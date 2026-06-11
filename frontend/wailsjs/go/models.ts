export namespace main {
	
	export class DayForecast {
	    date: string;
	    high: string;
	    low: string;
	    desc: string;
	
	    static createFrom(source: any = {}) {
	        return new DayForecast(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.high = source["high"];
	        this.low = source["low"];
	        this.desc = source["desc"];
	    }
	}
	export class DayInfo {
	    year: number;
	    month: number;
	    day: number;
	    weekDay: number;
	    isToday: boolean;
	    isWeekend: boolean;
	    isOtherMonth: boolean;
	    lunarDayText: string;
	    lunarMonthText: string;
	    lunarYearText: string;
	    zodiac: string;
	    solarTerm: string;
	    festival: string;
	    hasNote: boolean;
	
	    static createFrom(source: any = {}) {
	        return new DayInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.year = source["year"];
	        this.month = source["month"];
	        this.day = source["day"];
	        this.weekDay = source["weekDay"];
	        this.isToday = source["isToday"];
	        this.isWeekend = source["isWeekend"];
	        this.isOtherMonth = source["isOtherMonth"];
	        this.lunarDayText = source["lunarDayText"];
	        this.lunarMonthText = source["lunarMonthText"];
	        this.lunarYearText = source["lunarYearText"];
	        this.zodiac = source["zodiac"];
	        this.solarTerm = source["solarTerm"];
	        this.festival = source["festival"];
	        this.hasNote = source["hasNote"];
	    }
	}
	export class MonthData {
	    year: number;
	    month: number;
	    days: DayInfo[];
	    todayYear: number;
	    todayMonth: number;
	    todayDay: number;
	
	    static createFrom(source: any = {}) {
	        return new MonthData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.year = source["year"];
	        this.month = source["month"];
	        this.days = this.convertValues(source["days"], DayInfo);
	        this.todayYear = source["todayYear"];
	        this.todayMonth = source["todayMonth"];
	        this.todayDay = source["todayDay"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class Note {
	    id: number;
	    year: number;
	    month: number;
	    day: number;
	    content: string;
	    done: boolean;
	    createdAt: string;
	
	    static createFrom(source: any = {}) {
	        return new Note(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.year = source["year"];
	        this.month = source["month"];
	        this.day = source["day"];
	        this.content = source["content"];
	        this.done = source["done"];
	        this.createdAt = source["createdAt"];
	    }
	}
	export class WeatherDetail {
	    temp: string;
	    feelsLike: string;
	    desc: string;
	    humidity: string;
	    wind: string;
	
	    static createFrom(source: any = {}) {
	        return new WeatherDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.temp = source["temp"];
	        this.feelsLike = source["feelsLike"];
	        this.desc = source["desc"];
	        this.humidity = source["humidity"];
	        this.wind = source["wind"];
	    }
	}
	export class WeatherInfo {
	    city: string;
	    current: WeatherDetail;
	    forecast: DayForecast[];
	    mock?: boolean;
	
	    static createFrom(source: any = {}) {
	        return new WeatherInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.city = source["city"];
	        this.current = this.convertValues(source["current"], WeatherDetail);
	        this.forecast = this.convertValues(source["forecast"], DayForecast);
	        this.mock = source["mock"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

