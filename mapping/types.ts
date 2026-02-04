export type MappingEntry ={
      target: string;        
      source: string;        
      modifier?: string;
      args?: Record<string, unknown>;     
    };

export type ColumnMapping = {
  source: string;
  target: string;
  index: number;        
  modifier?: string; 
  args?: Record<string, unknown>;  
};

export type ModifierFn = (
  value: string,
  row: string[],
  args?: Record<string, unknown>
) => string;

export type ModifierRegistry = Record<string, ModifierFn>;