// Automatic fire detection and sprinkler controller (Moore FSM)
`timescale 1ns/1ns
module fire_controller #(
    parameter VERIFY_N = 3,  // extra clock edges needed to confirm a fire
    parameter CLEAR_N  = 5   // clear clock edges before water is stopped
) (
    input  wire       clk,
    input  wire       reset,        // synchronous master reset (active high)
    input  wire       smoke,
    input  wire       heat,
    input  wire       flame,
    input  wire       manual_call,  // latching break-glass switch
    input  wire       ack,          // all-clear button
    output wire       normal_led,
    output wire       warning_led,
    output wire       alarm,
    output wire       sprinkler,
    output reg  [2:0] state
);
    localparam [2:0] NORMAL   = 3'b000,
                     WARNING  = 3'b001,
                     ALARM    = 3'b010,
                     SPRINKLE = 3'b011,
                     COOLDOWN = 3'b100,
                     HOLD     = 3'b101;

    wire any_det, confirm;
    fire_sensor_logic u_logic (
        .smoke   (smoke),
        .heat    (heat),
        .flame   (flame),
        .any_det (any_det),
        .confirm (confirm)
    );

    reg [2:0] next_state;
    reg [2:0] count, next_count;

    // Next-state and counter logic
    always @(*) begin
        next_state = state;
        next_count = 3'd0;
        case (state)
            NORMAL, WARNING: begin
                if (confirm || manual_call) next_state = ALARM;
                else if (any_det)           next_state = WARNING;
                else                        next_state = NORMAL;
            end
            ALARM: begin
                if (confirm) begin
                    if (count == VERIFY_N - 1) next_state = SPRINKLE;
                    else                       next_count = count + 3'd1;
                end
                else if (manual_call) next_state = ALARM;
                else if (any_det)     next_state = WARNING;
                else                  next_state = NORMAL;
            end
            SPRINKLE: begin
                if (!any_det) next_state = COOLDOWN;
            end
            COOLDOWN: begin
                if (any_det)                   next_state = SPRINKLE;
                else if (count == CLEAR_N - 1) next_state = HOLD;
                else                           next_count = count + 3'd1;
            end
            HOLD: begin
                if (confirm)                            next_state = ALARM;
                else if (ack && !any_det && !manual_call) next_state = NORMAL;
            end
            default: next_state = NORMAL;  // recover from unused codes (110, 111)
        endcase
    end

    // State and counter registers (synchronous active-high reset)
    always @(posedge clk) begin
        if (reset) begin
            state <= NORMAL;
            count <= 3'd0;
        end else begin
            state <= next_state;
            count <= next_count;
        end
    end

    // Moore outputs depend only on the present state
    assign normal_led  = (state == NORMAL);
    assign warning_led = (state == WARNING);
    assign alarm       = (state == ALARM) || (state == SPRINKLE) ||
                         (state == COOLDOWN) || (state == HOLD);
    assign sprinkler   = (state == SPRINKLE) || (state == COOLDOWN);
endmodule
