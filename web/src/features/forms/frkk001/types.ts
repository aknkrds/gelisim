export type QualityDecision = "U" | "UD";

export type FrKk001FormData = {
  general_info: {
    material_code: string;
    material_name: string;
    arrival_date: string;
    control_date: string;
    delivery_note_no: string;
    lot_no: string;
    quantity_received: string;
    quantity_sample: string;
    storage_area: string;
    supplier: string;
  };
  packaging_types: {
    cap: boolean;
    aluminum_tube: boolean;
    tin_tube: boolean;
    valve: boolean;
    actuator: boolean;
    box: boolean;
    bamboo_stick: boolean;
    vacuum_set: boolean;
    glass_bottle: boolean;
    plastic_bottle: boolean;
    label: boolean;
    set_carton: boolean;
    other: string;
  };
  quality_criteria: {
    color: QualityDecision;
    printing: QualityDecision;
    barcode_lot: QualityDecision;
    surface: QualityDecision;
    cleaning: QualityDecision;
    durability: QualityDecision;
    certificate: QualityDecision;
    labeling: QualityDecision;
    dimensions: QualityDecision;
  };
  extra_controls: {
    cap_valve_actuator: {
      thread_structure: QualityDecision;
      open_close: QualityDecision;
      spray_performance: QualityDecision;
      gasket_structure: QualityDecision;
      sealing: QualityDecision;
    };
    label: {
      print_shift: QualityDecision;
      color_match: QualityDecision;
      cutting: QualityDecision;
      adhesive_performance: QualityDecision;
      revision_correct: QualityDecision;
    };
  };
};

