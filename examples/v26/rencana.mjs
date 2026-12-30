import {direct} from './sutradara.mjs';

export function plan(timeline){
  const [order,price,shock,joke]=timeline.lines;
  const shots=direct(timeline,['jalu','nara'],{minimum:12,tail:14,cues:{
    [order.id]:{at:order.start-2,push:.055},
    [price.id]:{at:order.end-11,push:.04},
    [shock.id]:{at:price.end-4,push:.135},
    [joke.id]:{at:joke.start-3,push:.045}
  }});
  return {fps:timeline.fps,frames:timeline.frames,margin:[.05,.05,.05,.085],shots};
}
