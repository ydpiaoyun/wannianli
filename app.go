package main

import (
	"container/list"
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"math/rand"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/6tail/lunar-go/SolarUtil"
	"github.com/6tail/lunar-go/calendar"
	_ "github.com/go-sql-driver/mysql"
)

// ========= 数据结构 =========

type DayInfo struct {
	Year           int    `json:"year"`
	Month          int    `json:"month"`
	Day            int    `json:"day"`
	WeekDay        int    `json:"weekDay"`
	IsToday        bool   `json:"isToday"`
	IsWeekend      bool   `json:"isWeekend"`
	IsOtherMonth   bool   `json:"isOtherMonth"`
	LunarDayText   string `json:"lunarDayText"`
	LunarMonthText string `json:"lunarMonthText"`
	LunarYearText  string `json:"lunarYearText"`
	Zodiac         string `json:"zodiac"`
	SolarTerm      string `json:"solarTerm"`
	Festival       string `json:"festival"`
	HasNote        bool   `json:"hasNote"`
}

type MonthData struct {
	Year       int       `json:"year"`
	Month      int       `json:"month"`
	Days       []DayInfo `json:"days"`
	TodayYear  int       `json:"todayYear"`
	TodayMonth int       `json:"todayMonth"`
	TodayDay   int       `json:"todayDay"`
}

// Note 待办/记事
type Note struct {
	ID        int64  `json:"id"`
	Year      int    `json:"year"`
	Month     int    `json:"month"`
	Day       int    `json:"day"`
	Content   string `json:"content"`
	Done      bool   `json:"done"`
	CreatedAt string `json:"createdAt"`
}

// WeatherInfo 天气信息
type WeatherInfo struct {
	City     string        `json:"city"`
	Current  WeatherDetail `json:"current"`
	Forecast []DayForecast `json:"forecast"`
	Mock     bool          `json:"mock,omitempty"` // 是否为模拟数据
}

type WeatherDetail struct {
	Temp      string `json:"temp"`
	FeelsLike string `json:"feelsLike"`
	Desc      string `json:"desc"`
	Humidity  string `json:"humidity"`
	Wind      string `json:"wind"`
}

type DayForecast struct {
	Date string `json:"date"`
	High string `json:"high"`
	Low  string `json:"low"`
	Desc string `json:"desc"`
}

// 高德天气 API 响应结构

// 实况天气响应 (extensions=base)
type amapBaseResponse struct {
	Status   string            `json:"status"`
	Count    string            `json:"count"`
	Info     string            `json:"info"`
	Infocode string            `json:"infocode"`
	Lives    []amapLiveWeather `json:"lives"`
}

type amapLiveWeather struct {
	Province      string `json:"province"`
	City          string `json:"city"`
	Adcode        string `json:"adcode"`
	Weather       string `json:"weather"`
	Temperature   string `json:"temperature"`
	Winddirection string `json:"winddirection"`
	Windpower     string `json:"windpower"`
	Humidity      string `json:"humidity"`
	Reporttime    string `json:"reporttime"`
}

// 预报天气响应 (extensions=all)
type amapForecastResponse struct {
	Status    string         `json:"status"`
	Count     string         `json:"count"`
	Info      string         `json:"info"`
	Infocode  string         `json:"infocode"`
	Forecasts []amapForecast `json:"forecasts"`
}

type amapForecast struct {
	City       string     `json:"city"`
	Adcode     string     `json:"adcode"`
	Province   string     `json:"province"`
	Reporttime string     `json:"reporttime"`
	Casts      []amapCast `json:"casts"`
}

type amapCast struct {
	Date         string `json:"date"`
	Week         string `json:"week"`
	Dayweather   string `json:"dayweather"`
	Nightweather string `json:"nightweather"`
	Daytemp      string `json:"daytemp"`
	Nighttemp    string `json:"nighttemp"`
	Daywind      string `json:"daywind"`
	Nightwind    string `json:"nightwind"`
	Daypower     string `json:"daypower"`
	Nightpower   string `json:"nightpower"`
}

// 高德天气 API Key
const amapWeatherKey = "a817eea110afa4cf905e9d71898c9179"

// 城市名 -> 高德 adcode 映射
var cityToAdcode = map[string]string{
	"Beijing": "110000", "Shanghai": "310000", "Guangzhou": "440100",
	"Shenzhen": "440300", "Chengdu": "510100", "Hangzhou": "330100",
	"Wuhan": "420100", "Nanjing": "320100", "Chongqing": "500000",
	"Tianjin": "120000", "Suzhou": "320500", "XiAn": "610100",
	"Changsha": "430100", "Shenyang": "210100", "Qingdao": "370200",
	"Dalian": "210200", "Xiamen": "350200", "Ningbo": "330200",
	"Jinan": "370100", "Zhengzhou": "410100", "Harbin": "230100",
	"Changchun": "220100", "Kunming": "530100", "Fuzhou": "350100",
	"Hefei": "340100", "Nanchang": "360100", "Guiyang": "520100",
	"Taiyuan": "140100", "Shijiazhuang": "130100", "Lanzhou": "620100",
	"Nanning": "450100", "Haikou": "460100", "Lhasa": "540100",
	"Urumqi": "650100", "Hohhot": "150100", "Hong Kong": "810000",
	"Macao": "820000",
}

type App struct {
	ctx          context.Context
	db           *sql.DB
	weatherCache *WeatherInfo
	weatherTime  time.Time
	mu           sync.Mutex
}

func NewApp() *App { return &App{} }

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	a.initDB()
}

func (a *App) domReady(ctx context.Context)         {}
func (a *App) beforeClose(ctx context.Context) bool { return false }
func (a *App) shutdown(ctx context.Context) {
	if a.db != nil {
		a.db.Close()
	}
}

// ========= 数据库初始化 =========

func (a *App) initDB() {
	dsn := "piaoyun:p04GHgLZiMiWpQz7@tcp(mysql2.sqlpub.com:3307)/zxy_demo?charset=utf8mb4&parseTime=true"
	db, err := sql.Open("mysql", dsn)
	if err != nil {
		fmt.Println("DB open error:", err)
		return
	}
	db.SetMaxOpenConns(5)
	db.SetMaxIdleConns(2)
	db.SetConnMaxLifetime(time.Hour)

	// 验证连接
	if err = db.Ping(); err != nil {
		fmt.Println("DB ping error:", err)
		return
	}
	a.db = db

	_, err = db.Exec(`CREATE TABLE IF NOT EXISTS notes (
		id         INT AUTO_INCREMENT PRIMARY KEY,
		year       INT NOT NULL,
		month      INT NOT NULL,
		day        INT NOT NULL,
		content    TEXT NOT NULL,
		done       TINYINT NOT NULL DEFAULT 0,
		created_at DATETIME NOT NULL
	) DEFAULT CHARSET utf8mb4`)
	if err != nil {
		fmt.Println("DB create table error:", err)
	}

	// 设置表
	_, err = db.Exec(`CREATE TABLE IF NOT EXISTS app_settings (
		key_name VARCHAR(50) PRIMARY KEY,
		value_text TEXT
	) DEFAULT CHARSET utf8mb4`)
	if err != nil {
		fmt.Println("DB create settings table error:", err)
	}
}

// ========= 记事 CRUD =========

// GetNotes 获取某天的所有记事
func (a *App) GetNotes(year, month, day int) []Note {
	if a.db == nil {
		return []Note{}
	}
	rows, err := a.db.Query(
		`SELECT id, year, month, day, content, done, created_at FROM notes
		 WHERE year=? AND month=? AND day=? ORDER BY id ASC`,
		year, month, day,
	)
	if err != nil {
		return []Note{}
	}
	defer rows.Close()
	var notes []Note
	for rows.Next() {
		var n Note
		var done int
		rows.Scan(&n.ID, &n.Year, &n.Month, &n.Day, &n.Content, &done, &n.CreatedAt)
		n.Done = done == 1
		notes = append(notes, n)
	}
	if notes == nil {
		return []Note{}
	}
	return notes
}

// AddNote 添加记事
func (a *App) AddNote(year, month, day int, content string) Note {
	if a.db == nil || strings.TrimSpace(content) == "" {
		return Note{}
	}
	now := time.Now()
	res, err := a.db.Exec(
		`INSERT INTO notes (year, month, day, content, done, created_at) VALUES (?,?,?,?,0,?)`,
		year, month, day, strings.TrimSpace(content), now,
	)
	if err != nil {
		return Note{}
	}
	id, _ := res.LastInsertId()
	return Note{ID: id, Year: year, Month: month, Day: day, Content: strings.TrimSpace(content), Done: false, CreatedAt: now.Format("2006-01-02 15:04:05")}
}

// ToggleNote 切换完成状态
func (a *App) ToggleNote(id int64) bool {
	if a.db == nil {
		return false
	}
	_, err := a.db.Exec(`UPDATE notes SET done = IF(done=1,0,1) WHERE id=?`, id)
	return err == nil
}

// DeleteNote 删除记事
func (a *App) DeleteNote(id int64) bool {
	if a.db == nil {
		return false
	}
	_, err := a.db.Exec(`DELETE FROM notes WHERE id=?`, id)
	return err == nil
}

// UpdateNote 更新内容
func (a *App) UpdateNote(id int64, content string) bool {
	if a.db == nil || strings.TrimSpace(content) == "" {
		return false
	}
	_, err := a.db.Exec(`UPDATE notes SET content=? WHERE id=?`, strings.TrimSpace(content), id)
	return err == nil
}

// GetMonthNoteDays 获取某月有记事的日期集合（用于日历圆点标记）
func (a *App) GetMonthNoteDays(year, month int) []int {
	if a.db == nil {
		return []int{}
	}
	rows, err := a.db.Query(
		`SELECT DISTINCT day FROM notes WHERE year=? AND month=?`,
		year, month,
	)
	if err != nil {
		return []int{}
	}
	defer rows.Close()
	var days []int
	for rows.Next() {
		var d int
		rows.Scan(&d)
		days = append(days, d)
	}
	if days == nil {
		return []int{}
	}
	return days
}

// ========= 天气功能 =========

// GetCity 获取城市设置，默认为 Beijing
func (a *App) GetCity() string {
	if a.db == nil {
		return "Beijing"
	}
	var city string
	a.db.QueryRow("SELECT value_text FROM app_settings WHERE key_name='city'").Scan(&city)
	if city == "" {
		return "Beijing"
	}
	return city
}

// SetCity 保存城市设置
func (a *App) SetCity(city string) {
	if a.db == nil || strings.TrimSpace(city) == "" {
		return
	}
	city = strings.TrimSpace(city)
	a.db.Exec("INSERT INTO app_settings (key_name, value_text) VALUES ('city', ?) ON DUPLICATE KEY UPDATE value_text=?", city, city)
	// 清除天气缓存，下次请求时刷新
	a.mu.Lock()
	a.weatherCache = nil
	a.mu.Unlock()
}

// GetOpacity 获取透明度设置
func (a *App) GetOpacity() int {
	if a.db == nil {
		return 100
	}
	var val string
	a.db.QueryRow("SELECT value_text FROM app_settings WHERE key_name='opacity'").Scan(&val)
	if val == "" {
		return 100
	}
	n, err := strconv.Atoi(val)
	if err != nil || n < 30 || n > 100 {
		return 100
	}
	return n
}

// SetOpacity 保存透明度设置
func (a *App) SetOpacity(percent int) {
	if a.db == nil {
		return
	}
	if percent < 30 {
		percent = 30
	}
	if percent > 100 {
		percent = 100
	}
	a.db.Exec("INSERT INTO app_settings (key_name, value_text) VALUES ('opacity', ?) ON DUPLICATE KEY UPDATE value_text=?", percent, percent)
}

// GetWeather 获取天气信息（带 30 分钟缓存，API 失败时返回模拟数据）
func (a *App) GetWeather() (WeatherInfo, error) {
	a.mu.Lock()
	if a.weatherCache != nil && time.Since(a.weatherTime) < 30*time.Minute {
		w := *a.weatherCache
		a.mu.Unlock()
		fmt.Println("[Weather] 使用缓存")
		return w, nil
	}
	a.mu.Unlock()

	city := a.GetCity()
	fmt.Println("[Weather] 请求城市:", city)

	info, err := a.fetchWeatherFromAmap(city)
	if err != nil {
		fmt.Println("[Weather] API 请求失败，使用模拟数据:", err)
		mock := a.getMockWeather(city)
		a.mu.Lock()
		a.weatherCache = &mock
		a.weatherTime = time.Now()
		a.mu.Unlock()
		return mock, nil
	}

	a.mu.Lock()
	a.weatherCache = &info
	a.weatherTime = time.Now()
	a.mu.Unlock()
	return info, nil
}

// fetchWeatherFromAmap 从高德天气 API 获取天气（内部方法）
func (a *App) fetchWeatherFromAmap(city string) (WeatherInfo, error) {
	adcode, ok := cityToAdcode[city]
	if !ok {
		return WeatherInfo{}, fmt.Errorf("不支持的城市: %s", city)
	}

	// 并行请求实况天气 + 预报天气
	var wg sync.WaitGroup
	var live *amapLiveWeather
	var casts []amapCast
	var liveErr, castErr error

	wg.Add(2)
	go func() {
		defer wg.Done()
		live, liveErr = a.fetchAmapLive(adcode)
	}()
	go func() {
		defer wg.Done()
		casts, castErr = a.fetchAmapForecast(adcode)
	}()
	wg.Wait()

	if liveErr != nil {
		return WeatherInfo{}, fmt.Errorf("获取实况天气失败: %v", liveErr)
	}
	if castErr != nil {
		return WeatherInfo{}, fmt.Errorf("获取预报天气失败: %v", castErr)
	}

	info := WeatherInfo{}
	if live != nil {
		info.City = live.City
		info.Current = WeatherDetail{
			Temp:      live.Temperature + "°C",
			FeelsLike: live.Temperature + "°C",
			Desc:      live.Weather,
			Humidity:  live.Humidity + "%",
			Wind:      live.Winddirection + "风" + live.Windpower + "级",
		}
	}

	for _, c := range casts {
		info.Forecast = append(info.Forecast, DayForecast{
			Date: c.Date,
			High: c.Daytemp + "°",
			Low:  c.Nighttemp + "°",
			Desc: c.Dayweather,
		})
	}

	return info, nil
}

// fetchAmapLive 获取实时天气 (extensions=base)
func (a *App) fetchAmapLive(adcode string) (*amapLiveWeather, error) {
	apiUrl := fmt.Sprintf("https://restapi.amap.com/v3/weather/weatherInfo?key=%s&city=%s&extensions=base&output=JSON",
		amapWeatherKey, adcode)

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Get(apiUrl)
	if err != nil {
		return nil, fmt.Errorf("请求失败: %v", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("读取数据失败: %v", err)
	}

	var result amapBaseResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("解析数据失败: %v", err)
	}

	if result.Status != "1" {
		return nil, fmt.Errorf("API返回错误 (infocode=%s): %s", result.Infocode, result.Info)
	}
	if len(result.Lives) == 0 {
		return nil, fmt.Errorf("未获取到实况天气数据")
	}

	return &result.Lives[0], nil
}

// fetchAmapForecast 获取预报天气 (extensions=all)
func (a *App) fetchAmapForecast(adcode string) ([]amapCast, error) {
	apiUrl := fmt.Sprintf("https://restapi.amap.com/v3/weather/weatherInfo?key=%s&city=%s&extensions=all&output=JSON",
		amapWeatherKey, adcode)

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Get(apiUrl)
	if err != nil {
		return nil, fmt.Errorf("请求失败: %v", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("读取数据失败: %v", err)
	}

	var result amapForecastResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("解析数据失败: %v", err)
	}

	if result.Status != "1" {
		return nil, fmt.Errorf("API返回错误 (infocode=%s): %s", result.Infocode, result.Info)
	}
	if len(result.Forecasts) == 0 {
		return nil, fmt.Errorf("未获取到预报天气数据")
	}

	return result.Forecasts[0].Casts, nil
}

// getMockWeather 生成模拟天气数据（API 不可用时的 fallback）
func (a *App) getMockWeather(city string) WeatherInfo {
	now := time.Now()
	// 根据当前月份生成合理的模拟温度
	month := int(now.Month())
	// 北京近似气温：春(3-5) 10-25°C, 夏(6-8) 20-35°C, 秋(9-11) 5-25°C, 冬(12-2) -5-10°C
	var baseHigh, baseLow int
	switch {
	case month >= 3 && month <= 5:
		baseHigh, baseLow = 18, 8
	case month >= 6 && month <= 8:
		baseHigh, baseLow = 30, 20
	case month >= 9 && month <= 11:
		baseHigh, baseLow = 18, 5
	default:
		baseHigh, baseLow = 5, -3
	}
	// 加入随机波动
	rand.Seed(time.Now().UnixNano())
	high := baseHigh + rand.Intn(5) - 2
	_ = baseLow // 预留给未来扩展
	feelsLike := high - 1

	descs := []string{"晴", "多云", "阴", "小雨", "阵雨"}
	desc := descs[rand.Intn(len(descs))]

	winds := []string{"东风", "南风", "西风", "北风", "东南风", "西北风"}
	wind := winds[rand.Intn(len(winds))] + fmt.Sprintf("%d", 8+rand.Intn(10)) + "km/h"

	humidity := 40 + rand.Intn(40)

	info := WeatherInfo{
		City: city,
		Mock: true,
		Current: WeatherDetail{
			Temp:      fmt.Sprintf("%d°C", high),
			FeelsLike: fmt.Sprintf("%d°C", feelsLike),
			Desc:      desc,
			Humidity:  fmt.Sprintf("%d%%", humidity),
			Wind:      wind,
		},
	}

	// 生成 3 天预报
	for i := 0; i < 3; i++ {
		d := now.AddDate(0, 0, i)
		fh := baseHigh + rand.Intn(4) - 1 - i
		fl := baseLow + rand.Intn(3) - 1 - i
		fd := descs[rand.Intn(len(descs))]
		info.Forecast = append(info.Forecast, DayForecast{
			Date: d.Format("2006-01-02"),
			High: fmt.Sprintf("%d°", fh),
			Low:  fmt.Sprintf("%d°", fl),
			Desc: fd,
		})
	}

	fmt.Println("[Weather] 返回模拟天气数据")
	return info
}

// ========= 工具函数 =========

func joinFestivals(lunarFes, solarFes *list.List) string {
	var all []string
	if lunarFes != nil {
		for e := lunarFes.Front(); e != nil; e = e.Next() {
			all = append(all, fmt.Sprint(e.Value))
		}
	}
	if solarFes != nil {
		for e := solarFes.Front(); e != nil; e = e.Next() {
			all = append(all, fmt.Sprint(e.Value))
		}
	}
	return strings.Join(all, " ")
}

// ========= 核心方法 =========

func (a *App) GetCurrentDate() map[string]int {
	t := time.Now()
	return map[string]int{"year": t.Year(), "month": int(t.Month()), "day": t.Day()}
}

func (a *App) GetMonthData(year int, month int) MonthData {
	today := time.Now()
	firstDay := time.Date(year, time.Month(month), 1, 0, 0, 0, 0, time.Local)
	firstWd := int(firstDay.Weekday())
	prependDays := firstWd

	monthDays := SolarUtil.GetDaysOfMonth(year, month)
	var days []DayInfo

	// 补上月
	if prependDays > 0 {
		prevM, prevY := month-1, year
		if prevM == 0 {
			prevM = 12
			prevY = year - 1
		}
		prevDays := SolarUtil.GetDaysOfMonth(prevY, prevM)
		for i := 0; i < prependDays; i++ {
			d := prevDays - prependDays + i + 1
			days = append(days, makeDayInfo(prevY, prevM, d, true))
		}
	}

	// 本月
	isTY := year == today.Year() && month == int(today.Month())
	tDY := today.Day()
	for d := 1; d <= monthDays; d++ {
		info := makeDayInfo(year, month, d, false)
		if isTY && d == tDY {
			info.IsToday = true
		}
		days = append(days, info)
	}

	// 补下月
	needTotal := ((len(days) + 5) / 6) * 6
	if needTotal < 42 {
		needTotal = 42
	}
	appendCount := needTotal - len(days)
	nextM, nextY := month+1, year
	if nextM > 12 {
		nextM = 1
		nextY = year + 1
	}
	for d := 1; d <= appendCount; d++ {
		days = append(days, makeDayInfo(nextY, nextM, d, true))
	}

	return MonthData{
		Year: year, Month: month, Days: days,
		TodayYear: today.Year(), TodayMonth: int(today.Month()), TodayDay: today.Day(),
	}
}

func makeDayInfo(year, month, day int, isOtherMonth bool) DayInfo {
	solar := calendar.NewSolarFromYmd(year, month, day)
	lunarDay := calendar.NewLunarFromSolar(solar)

	wd := int(solar.GetWeek())

	return DayInfo{
		Year: year, Month: month, Day: day,
		WeekDay:        wd,
		IsWeekend:      wd == 0 || wd == 6,
		IsOtherMonth:   isOtherMonth,
		LunarDayText:   lunarDay.GetDayInChinese(),
		LunarMonthText: lunarDay.GetMonthInChinese(),
		LunarYearText:  lunarDay.GetYearInChinese() + "年",
		Zodiac:         lunarDay.GetYearShengXiao(),
		SolarTerm:      getSolarTerm(lunarDay),
		Festival:       joinFestivals(lunarDay.GetFestivals(), solar.GetFestivals()),
	}
}

func getSolarTerm(lunarDay *calendar.Lunar) string {
	jieQi := lunarDay.GetJieQiTable()
	if jieQi == nil {
		return ""
	}
	solar := lunarDay.GetSolar()
	for name, s := range jieQi {
		if s.GetYear() == solar.GetYear() && s.GetMonth() == solar.GetMonth() && s.GetDay() == solar.GetDay() {
			return name
		}
	}
	return ""
}
