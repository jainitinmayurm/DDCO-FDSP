// Combinational sensor logic for the fire detection system
`timescale 1ns/1ns
module fire_sensor_logic (
    input  wire smoke,    // 1 = smoke detected
    input  wire heat,     // 1 = temperature above limit
    input  wire flame,    // 1 = flame detected
    output wire any_det,  // at least one sensor active
    output wire confirm   // at least two sensors active (majority)
);
    assign any_det = smoke | heat | flame;
    assign confirm = (smoke & heat) | (smoke & flame) | (heat & flame);
endmodule
