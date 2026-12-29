type Scheduled<F extends (...args: any[]) => any> = ((...args: Parameters<F>) => void) & { cancel(): void }
type QueryValue = string | number | boolean | null | undefined
export declare function debounce<F extends (...args: any[]) => any>(fn: F,wait?: number,immediate?: boolean): Scheduled<F>
export declare function throttle<F extends (...args: any[]) => any>(fn: F,wait?: number,immediate?: boolean): Scheduled<F>
export declare function formatTime(value: Date|string|number,format?: string): string
export declare function randomInt(min: number,max: number): number
export declare function shuffle<T>(items: readonly T[]): T[]
export declare function guid(): string
export declare function uniqueId(prefix?: string): string
export declare function hexToRgb(hex: string): [number,number,number]
export declare function rgbToHex(r: number,g: number,b: number): string
export declare function trim(value: string,mode?: 'both'|'all'|'start'|'end'): string
export declare function validate(value: string,rule: 'email'|'integer'|'mobile'|'hex'|RegExp): boolean
export declare function toQuery(params: Record<string,QueryValue|QueryValue[]>): string
export declare function parseQuery(query: string): Record<string,string|string[]>
export declare function withQuery(url:string,params:Parameters<typeof toQuery>[0]): string
export declare function deepClone<T>(value:T): T
export declare function deepMerge<T extends object,U extends object>(target:T,source:U): Omit<T,keyof U> & U
export declare function getRect(el: Element|string|null): Omit<DOMRectReadOnly,'toJSON'>|null
export declare function range(min:number,max:number,value:number): number
export declare function addUnit(value:string|number,unit?:string): string
export declare function sleep(ms?:number): Promise<void>
export declare function priceFormat(value:number,decimals?:number,locale?:string): string
export declare function themeColor(name:'primary'|'success'|'danger'|'warning'|'link'|'text'|'regular'|'secondary'|'background'|'border',root?:Element): string
