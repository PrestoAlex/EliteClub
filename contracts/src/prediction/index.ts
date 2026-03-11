import { Blockchain } from '@btc-vision/btc-runtime/runtime';
import { revertOnError } from '@btc-vision/btc-runtime/runtime/abort/abort';
import { PredictionMarketsContract } from './PredictionMarketsContract';

Blockchain.contract = () => {
  return new PredictionMarketsContract();
};
