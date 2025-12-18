import { Complex } from "../math/Complex";

export type ParamValue = number | Complex | string;

export interface BlockConfig {
  [key: string]: ParamValue;
}

export interface BlockState {
  id: string;
  type: string;
  params: BlockConfig;
}

export interface BlockParamDefinition {
  key: string;
  label: string;
  type: 'complex' | 'number' | 'text';
  defaultValue: ParamValue;
}

export interface BlockDefinition {
  type: string;
  label: string;
  apply: (z: Complex, params: BlockConfig, z0?: Complex) => Complex;
  prepare?: (params: BlockConfig) => (z: Complex, params: BlockConfig, z0?: Complex) => Complex;
  paramSchema: BlockParamDefinition[];
}
