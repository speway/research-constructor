declare module "ola" {
  export default function Ola(value:{score:number}):{score:number;set(value:{score:number},duration:number):void};
}
declare module "gifenc" {
  type Palette = number[][];
  export function GIFEncoder():{
    writeFrame(data:Uint8Array,width:number,height:number,options:{palette:Palette;delay:number;repeat:number}):void;
    finish():void;
    bytes():Uint8Array;
  };
  export function quantize(data:Uint8ClampedArray,count:number):Palette;
  export function applyPalette(data:Uint8ClampedArray,palette:Palette):Uint8Array;
}
