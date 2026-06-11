// 万年历 - Alpine.js 应用
function calendarApp() {
  return {
    year: 2026,
    month: 6,
    days: [],
    selectedDay: null,
    notes: [],
    noteDays: new Set(),       // 本月有记事的日期集合
    monthLunarText: '',
    weekNames: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    newNoteText: '',            // 输入框内容
    editingNoteId: null,        // 正在编辑的记事ID
    editingNoteText: '',        // 编辑框内容
    noteLoading: false,
    // 窗口控制
    opacityPercent: 100,        // 透明度百分比
    showSettings: false,        // 设置面板
    isFullscreen: false,
    // 天气
    weather: null,
    weatherCity: '',
    weatherLoading: false,
    weatherError: '',        // 天气加载错误信息
    cityList: [
      { value: 'Beijing', label: '北京' },
      { value: 'Shanghai', label: '上海' },
      { value: 'Guangzhou', label: '广州' },
      { value: 'Shenzhen', label: '深圳' },
      { value: 'Chengdu', label: '成都' },
      { value: 'Hangzhou', label: '杭州' },
      { value: 'Wuhan', label: '武汉' },
      { value: 'Nanjing', label: '南京' },
      { value: 'Chongqing', label: '重庆' },
      { value: 'Tianjin', label: '天津' },
      { value: 'Suzhou', label: '苏州' },
      { value: 'XiAn', label: '西安' },
      { value: 'Changsha', label: '长沙' },
      { value: 'Shenyang', label: '沈阳' },
      { value: 'Qingdao', label: '青岛' },
      { value: 'Dalian', label: '大连' },
      { value: 'Xiamen', label: '厦门' },
      { value: 'Ningbo', label: '宁波' },
      { value: 'Jinan', label: '济南' },
      { value: 'Zhengzhou', label: '郑州' },
      { value: 'Harbin', label: '哈尔滨' },
      { value: 'Changchun', label: '长春' },
      { value: 'Kunming', label: '昆明' },
      { value: 'Fuzhou', label: '福州' },
      { value: 'Hefei', label: '合肥' },
      { value: 'Nanchang', label: '南昌' },
      { value: 'Guiyang', label: '贵阳' },
      { value: 'Taiyuan', label: '太原' },
      { value: 'Shijiazhuang', label: '石家庄' },
      { value: 'Lanzhou', label: '兰州' },
      { value: 'Nanning', label: '南宁' },
      { value: 'Haikou', label: '海口' },
      { value: 'Lhasa', label: '拉萨' },
      { value: 'Urumqi', label: '乌鲁木齐' },
      { value: 'Hohhot', label: '呼和浩特' },
      { value: 'Hong Kong', label: '香港' },
      { value: 'Macao', label: '澳门' },
    ],

    // 天气 SVG 插图（Base64 编码，premium 风格）
    weatherSVGs: {
      'weather-sunny':    'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3A8FD4"/><stop offset="45%" stop-color="#6DB9EE"/><stop offset="100%" stop-color="#C5E5FC"/></linearGradient><radialGradient id="b" cx="75%" cy="22%" r="50%"><stop offset="0%" stop-color="#FFF8E1" stop-opacity="0.95"/><stop offset="30%" stop-color="#FFE082" stop-opacity="0.5"/><stop offset="70%" stop-color="#FFB300" stop-opacity="0.08"/><stop offset="100%" stop-opacity="0"/></radialGradient></defs><rect width="200" height="150" fill="url(#a)"/><rect width="200" height="150" fill="url(#b)"/><circle cx="150" cy="33" r="19" fill="#FFCA28"/><circle cx="150" cy="33" r="11" fill="#FFF9C4" opacity="0.85"/><g opacity="0.18"><line x1="150" y1="10" x2="150" y2="2" stroke="#FFE082" stroke-width="2"/><line x1="170" y1="22" x2="178" y2="16" stroke="#FFE082" stroke-width="1.5"/><line x1="130" y1="22" x2="122" y2="16" stroke="#FFE082" stroke-width="1.5"/><line x1="172" y1="36" x2="180" y2="33" stroke="#FFE082" stroke-width="1.5"/><line x1="128" y1="36" x2="120" y2="33" stroke="#FFE082" stroke-width="1.5"/></g></svg>'),
      'weather-cloudy':  'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5A9FD4"/><stop offset="50%" stop-color="#89C4EB"/><stop offset="100%" stop-color="#D6EEFC"/></linearGradient></defs><rect width="200" height="150" fill="url(#a)"/><circle cx="145" cy="35" r="14" fill="#FFF9C4" opacity="0.6"/><ellipse cx="160" cy="70" rx="42" ry="22" fill="#F8FAFC" opacity="0.9"/><ellipse cx="162" cy="68" rx="38" ry="19" fill="#FFF"/><ellipse cx="130" cy="82" rx="30" ry="18" fill="#F5F7FA" opacity="0.85"/><ellipse cx="45" cy="85" rx="35" ry="20" fill="#EBF0F5" opacity="0.8"/><ellipse cx="75" cy="78" rx="28" ry="16" fill="#F2F5F9" opacity="0.85"/></svg>'),
      'weather-overcast':'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#758696"/><stop offset="35%" stop-color="#8D9CAA"/><stop offset="70%" stop-color="#A8B5C0"/><stop offset="100%" stop-color="#C4CDD5"/></linearGradient></defs><rect width="200" height="150" fill="url(#a)"/><ellipse cx="100" cy="45" rx="90" ry="30" fill="#9AA8B5" opacity="0.5"/><ellipse cx="70" cy="70" rx="75" ry="28" fill="#8D9CAA" opacity="0.6"/><ellipse cx="140" cy="55" rx="70" ry="24" fill="#95A4B2" opacity="0.55"/><ellipse cx="100" cy="90" rx="85" ry="26" fill="#A5B2BE" opacity="0.5"/><ellipse cx="80" cy="110" rx="80" ry="25" fill="#BCC7D0" opacity="0.4"/></svg>'),
      'weather-rain':    'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4B5D6B"/><stop offset="40%" stop-color="#607482"/><stop offset="75%" stop-color="#7C8E9B"/><stop offset="100%" stop-color="#9CABB6"/></linearGradient></defs><rect width="200" height="150" fill="url(#a)"/><ellipse cx="100" cy="38" rx="85" ry="28" fill="#6B7D8B" opacity="0.6"/><ellipse cx="70" cy="45" rx="65" ry="22" fill="#5A6E7C" opacity="0.5"/><g stroke="#9CB8CC" stroke-width="1.2" opacity="0.45"><line x1="45" y1="68" x2="38" y2="90"/><line x1="75" y1="72" x2="68" y2="94"/><line x1="105" y1="65" x2="98" y2="87"/><line x1="140" y1="70" x2="133" y2="92"/><line x1="55" y1="88" x2="48" y2="110"/><line x1="88" y1="92" x2="81" y2="114"/><line x1="125" y1="85" x2="118" y2="107"/><line x1="160" y1="90" x2="153" y2="112"/><line x1="65" y1="108" x2="58" y2="130"/><line x1="100" y1="112" x2="93" y2="134"/><line x1="140" y1="105" x2="133" y2="127"/></g></svg>'),
      'weather-thunder': 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2A2E3D"/><stop offset="35%" stop-color="#3D4355"/><stop offset="65%" stop-color="#555B6E"/><stop offset="100%" stop-color="#757B8C"/></linearGradient><radialGradient id="b" cx="58%" cy="30%" r="30%"><stop offset="0%" stop-color="#E8D5FF" stop-opacity="0.5"/><stop offset="40%" stop-color="#BFA0E8" stop-opacity="0.15"/><stop offset="100%" stop-opacity="0"/></radialGradient></defs><rect width="200" height="150" fill="url(#a)"/><rect width="200" height="150" fill="url(#b)"/><ellipse cx="100" cy="35" rx="90" ry="30" fill="#3A4050" opacity="0.6"/><polygon points="112,20 104,52 118,52 106,90 128,52 114,52 124,20" fill="#FFF3E0" opacity="0.85"/><polygon points="112,22 106,50 118,50 108,84 126,50 114,50 122,22" fill="#FFFDE7" opacity="0.9"/></svg>'),
      'weather-snow':    'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#A3BEDB"/><stop offset="40%" stop-color="#C4D6E8"/><stop offset="100%" stop-color="#E6EEF6"/></linearGradient></defs><rect width="200" height="150" fill="url(#a)"/><ellipse cx="100" cy="30" rx="88" ry="24" fill="#B8CCDE" opacity="0.5"/><g fill="#FFF" opacity="0.7"><circle cx="35" cy="45" r="4"/><circle cx="50" cy="38" r="3"/><circle cx="75" cy="52" r="3.5"/><circle cx="95" cy="42" r="2.5"/><circle cx="115" cy="48" r="3"/><circle cx="140" cy="44" r="3.5"/><circle cx="165" cy="50" r="2.5"/><circle cx="30" cy="72" r="3"/><circle cx="58" cy="68" r="2.5"/><circle cx="80" cy="75" r="3.5"/><circle cx="108" cy="70" r="3"/><circle cx="130" cy="65" r="2.5"/><circle cx="155" cy="72" r="3"/><circle cx="175" cy="68" r="2"/><circle cx="42" cy="95" r="2.5"/><circle cx="68" cy="90" r="3"/><circle cx="98" cy="92" r="2"/><circle cx="125" cy="88" r="3"/><circle cx="150" cy="95" r="2.5"/><circle cx="170" cy="90" r="2"/></g></svg>'),
      'weather-fog':     'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#C8CCD0"/><stop offset="30%" stop-color="#D5D8DB"/><stop offset="60%" stop-color="#DFE2E4"/><stop offset="100%" stop-color="#E8EAEB"/></linearGradient></defs><rect width="200" height="150" fill="url(#a)"/><ellipse cx="50" cy="60" rx="60" ry="25" fill="#DADDE0" opacity="0.5"/><ellipse cx="120" cy="50" rx="55" ry="22" fill="#D0D4D7" opacity="0.45"/><ellipse cx="160" cy="75" rx="50" ry="20" fill="#D5D8DB" opacity="0.4"/><ellipse cx="80" cy="95" rx="65" ry="22" fill="#DCDEE0" opacity="0.4"/><ellipse cx="140" cy="110" rx="55" ry="20" fill="#E0E2E4" opacity="0.35"/></svg>'),
      'weather-wind':    'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8DACC4"/><stop offset="40%" stop-color="#A8C2D8"/><stop offset="100%" stop-color="#CDDCE8"/></linearGradient></defs><rect width="200" height="150" fill="url(#a)"/><g stroke="#7A9FC0" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.5"><path d="M20,35 Q60,30 100,38 Q140,46 180,38"/><path d="M10,55 Q55,50 100,58 Q150,66 190,55"/><path d="M30,75 Q70,70 115,78 Q160,86 195,75"/><path d="M15,98 Q60,92 110,100 Q150,106 185,96"/></g><g fill="#8DACC4" opacity="0.35"><circle cx="25" cy="33" r="3"/><circle cx="85" cy="44" r="2.5"/><circle cx="155" cy="36" r="3"/><circle cx="50" cy="56" r="2"/><circle cx="120" cy="62" r="2.5"/><circle cx="170" cy="56" r="2"/></g></svg>'),
    },

    _weatherBg(cls) {
      return this.weatherSVGs[cls] || '';
    },

    async init() {
      try {
        const today = await window.go.main.App.GetCurrentDate();
        this.year = today.year;
        this.month = today.month;
      } catch (e) {
        const now = new Date();
        this.year = now.getFullYear();
        this.month = now.getMonth() + 1;
      }
      await this.loadMonth();
      // 加载城市和天气
      await this.loadCity();
      await this.loadWeather();
      // 加载透明度设置
      await this.loadOpacity();
    },

    async loadMonth() {
      try {
        const data = await window.go.main.App.GetMonthData(this.year, this.month);
        this.days = data.days || [];
        if (this.days.length > 0) {
          const midDay = this.days.find(d => !d.isOtherMonth && d.day === 15);
          if (midDay) {
            this.monthLunarText = midDay.lunarYearText + ' ' + midDay.lunarMonthText;
          }
        }
        // 加载本月有记事的日期（用于圆点标记）
        await this.loadMonthNoteDays();
        // 应用已有天气数据到新月份的日期格子
        this._applyWeatherToDays();
        // 重置选中
        if (this.selectedDay && (this.selectedDay.year !== this.year || this.selectedDay.month !== this.month)) {
          this.selectedDay = null;
          this.notes = [];
        }
      } catch (e) {
        console.error('加载月历失败:', e);
      }
    },

    async loadMonthNoteDays() {
      try {
        const days = await window.go.main.App.GetMonthNoteDays(this.year, this.month);
        this.noteDays = new Set(days || []);
      } catch (e) {
        this.noteDays = new Set();
      }
    },

    async selectDay(day) {
      this.selectedDay = day;
      this.newNoteText = '';
      this.editingNoteId = null;
      await this.loadNotes(day);
    },

    async loadNotes(day) {
      try {
        const list = await window.go.main.App.GetNotes(day.year, day.month, day.day);
        this.notes = list || [];
      } catch (e) {
        this.notes = [];
      }
    },

    // -------- 记事操作 --------

    async addNote() {
      const text = this.newNoteText.trim();
      if (!text || !this.selectedDay) return;
      this.noteLoading = true;
      try {
        const note = await window.go.main.App.AddNote(
          this.selectedDay.year, this.selectedDay.month, this.selectedDay.day, text
        );
        if (note && note.id) {
          this.notes.push(note);
          this.newNoteText = '';
          // 更新本月圆点标记
          this.noteDays.add(this.selectedDay.day);
          this.noteDays = new Set(this.noteDays); // 触发响应式
        }
      } catch (e) {
        console.error('添加记事失败:', e);
      }
      this.noteLoading = false;
    },

    async toggleNote(note) {
      try {
        await window.go.main.App.ToggleNote(note.id);
        note.done = !note.done;
      } catch (e) {
        console.error('切换状态失败:', e);
      }
    },

    async deleteNote(note) {
      try {
        await window.go.main.App.DeleteNote(note.id);
        this.notes = this.notes.filter(n => n.id !== note.id);
        // 如果该天没有记事了，移除圆点
        if (this.notes.length === 0 && this.selectedDay) {
          this.noteDays.delete(this.selectedDay.day);
          this.noteDays = new Set(this.noteDays);
        }
      } catch (e) {
        console.error('删除记事失败:', e);
      }
    },

    startEditNote(note) {
      this.editingNoteId = note.id;
      this.editingNoteText = note.content;
      // 聚焦到编辑框
      this.$nextTick(() => {
        const el = document.getElementById('edit-input-' + note.id);
        if (el) el.focus();
      });
    },

    async saveEditNote(note) {
      const text = this.editingNoteText.trim();
      if (!text) { this.cancelEditNote(); return; }
      try {
        await window.go.main.App.UpdateNote(note.id, text);
        note.content = text;
      } catch (e) {
        console.error('更新记事失败:', e);
      }
      this.editingNoteId = null;
      this.editingNoteText = '';
    },

    cancelEditNote() {
      this.editingNoteId = null;
      this.editingNoteText = '';
    },

    handleNoteKeydown(event, note) {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        this.saveEditNote(note);
      } else if (event.key === 'Escape') {
        this.cancelEditNote();
      }
    },

    handleAddKeydown(event) {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        this.addNote();
      }
    },

    // -------- 辅助 --------

    isSelected(day) {
      if (!this.selectedDay) return false;
      return day.year === this.selectedDay.year &&
             day.month === this.selectedDay.month &&
             day.day === this.selectedDay.day;
    },

    // 计算日期格子的 CSS class 集合（含天气背景类）
    // day.wc 由 _applyWeatherToDays() 注入，确保 Alpine 能直接追踪
    getDayClasses(day) {
      const classes = {
        'other-month': day.isOtherMonth,
        'today': day.isToday,
        'selected': this.isSelected(day),
        'weekend': day.isWeekend,
      };
      if (day.wc) classes[day.wc] = true;
      return classes;
    },

    dayHasNote(day) {
      return !day.isOtherMonth && this.noteDays.has(day.day);
    },

    prevMonth() {
      this.month--;
      if (this.month < 1) { this.month = 12; this.year--; }
      this.loadMonth();
    },

    nextMonth() {
      this.month++;
      if (this.month > 12) { this.month = 1; this.year++; }
      this.loadMonth();
    },

    prevYear() { this.year--; this.loadMonth(); },
    nextYear() { this.year++; this.loadMonth(); },

    async goToday() {
      try {
        const today = await window.go.main.App.GetCurrentDate();
        this.year = today.year;
        this.month = today.month;
      } catch (e) {
        const now = new Date();
        this.year = now.getFullYear();
        this.month = now.getMonth() + 1;
      }
      await this.loadMonth();
    },

    // ------- 窗口控制 -------

    setOpacity() {
      const alpha = this.opacityPercent / 100;
      document.documentElement.style.setProperty('--bg-opacity', alpha);
      // 持久化透明度设置
      try {
        window.go.main.App.SetOpacity(this.opacityPercent);
      } catch (e) {}
    },

    async loadOpacity() {
      try {
        const val = await window.go.main.App.GetOpacity();
        this.opacityPercent = val;
        this.setOpacity();
      } catch (e) {}
    },

    toggleFullscreen() {
      this.isFullscreen = !this.isFullscreen;
      try {
        if (this.isFullscreen) {
          window.runtime.WindowFullscreen();
        } else {
          window.runtime.WindowUnfullscreen();
        }
      } catch (e) {
        this.isFullscreen = !this.isFullscreen;
      }
    },

    // ------- 天气 -------

    async loadCity() {
      try {
        const city = await window.go.main.App.GetCity();
        this.weatherCity = city || 'Beijing';
      } catch (e) {
        this.weatherCity = 'Beijing';
      }
    },

    async loadWeather() {
      this.weatherLoading = true;
      this.weatherError = '';
      try {
        const info = await window.go.main.App.GetWeather();
        this.weather = info || null;
        if (!info) this.weatherError = '未获取到天气数据';
      } catch (e) {
        console.error('天气加载失败:', e);
        this.weather = null;
        this.weatherError = '天气加载失败：' + (e.message || e);
      }
      this.weatherLoading = false;
      // 将天气数据注入到日期对象上，让 Alpine 能可靠追踪
      this._applyWeatherToDays();
    },

    // 将天气 CSS 类和背景图注入到每个 day 对象上（Alpine 依赖追踪最可靠的方式）
    _applyWeatherToDays() {
      if (!this.days) return;
      for (const day of this.days) {
        if (!day.isOtherMonth && this.weather) {
          day.wc = this.getWeatherClass(day);
          day.wbg = this._weatherBg(day.wc);
        } else {
          day.wc = '';
          day.wbg = '';
        }
      }
    },

    async saveCity() {
      const city = this.weatherCity.trim();
      if (!city) return;
      try {
        await window.go.main.App.SetCity(city);
        await this.loadWeather();
      } catch (e) {}
    },

    formatDate(day) {
      const m = String(day.month).padStart(2, '0');
      const d = String(day.day).padStart(2, '0');
      return day.year + '-' + m + '-' + d;
    },

    formatForecastDate(dateStr) {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        return parseInt(parts[1]) + '月' + parseInt(parts[2]) + '日';
      }
      return dateStr;
    },

    getForecastForDay(day) {
      if (!this.weather || !this.weather.forecast) return null;
      const ds = this.formatDate(day);
      return this.weather.forecast.find(f => f.date === ds) || null;
    },

    // 获取当前选中日期的天气预报（供模板调用）
    getSelectedForecast() {
      if (!this.weather || !this.weather.forecast) return null;
      if (!this.selectedDay) return null;
      return this.getForecastForDay(this.selectedDay);
    },

    // 根据天气描述返回对应的 CSS 类名（用于日期格子背景图案）
    getWeatherClass(day) {
      const f = this.getForecastForDay(day);
      if (!f || !f.desc) return '';
      const desc = f.desc;
      const map = [
        [['雷', '雷暴', '雷阵雨', '雷暴雨', '雷阵雪', '雷暴雪'], 'weather-thunder'],
        [['暴雨', '大雨', '中雨', '小雨', '阵雨', '毛毛雨', '零星小雨'], 'weather-rain'],
        [['雨夹雪', '冰粒', '冰雹'], 'weather-snow'],
        [['暴雪', '大雪', '中雪', '小雪', '雪'], 'weather-snow'],
        [['薄雾', '雾', '霾'], 'weather-fog'],
        [['多云'], 'weather-cloudy'],
        [['阴', '阴天', '阴霾'], 'weather-overcast'],
        [['晴', '阳光'], 'weather-sunny'],
        [['风', '大风'], 'weather-wind'],
      ];
      for (const [keywords, cls] of map) {
        if (keywords.some(k => desc.includes(k))) return cls;
      }
      return 'weather-cloudy';
    },

    // 以下两个方法保留备用
    getDayWeatherText(day) {
      const f = this.getForecastForDay(day);
      if (!f) return '';
      return f.high + '/' + f.low;
    },

    getDayWeatherIcon(day) {
      const f = this.getForecastForDay(day);
      if (!f) return '';
      return f.desc || '';
    }

  };
}
