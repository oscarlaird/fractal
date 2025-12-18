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
  description?: string;
  apply: (z: Complex, params: BlockConfig, z0?: Complex) => Complex;
  prepare?: (params: BlockConfig) => (z: Complex, params: BlockConfig, z0?: Complex) => Complex;
  format: (prev: string, params: BlockConfig) => string;
  paramSchema: BlockParamDefinition[];
}
