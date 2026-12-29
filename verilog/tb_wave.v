// Scenario used to record the 22-cycle timing waveform (Figures 10.1 & 10.2)
`timescale 1ns/1ns
module tb_wave;
    reg clk = 0, reset = 1, smoke = 0, heat = 0, flame = 0;
    reg manual_call = 0, ack = 0;
    wire normal_led, warning_led, alarm, sprinkler;
    wire [2:0] state;
    integer n;

    fire_controller dut (
        .clk         (clk),
        .reset       (reset),
        .smoke       (smoke),
        .heat        (heat),
        .flame       (flame),
        .manual_call (manual_call),
        .ack         (ack),
        .normal_led  (normal_led),
        .warning_led (warning_led),
        .alarm       (alarm),
        .sprinkler   (sprinkler),
        .state       (state)
    );

    always #5 clk = ~clk;

    initial begin
        $dumpfile("fire.vcd");
        $dumpvars(0, tb_wave);

        for (n = 0; n < 22; n = n + 1) begin
            @(negedge clk);
            reset = 0;
            smoke = (n >= 1 && n <= 8);
            heat  = (n >= 3 && n <= 9);
            flame = (n >= 5 && n <= 7);
            ack   = (n == 18);
            @(posedge clk);
            #1;
            $display("W %0d %b %b %b %b %0d %b %b %b",
                     n, smoke, heat, flame, ack,
                     state, warning_led, alarm, sprinkler);
        end
        $finish;
    end
endmodule
