// Self-checking testbench for fire_controller
`timescale 1ns/1ns
module tb_fire_controller;
    reg clk = 0, reset = 1, smoke = 0, heat = 0, flame = 0;
    reg manual_call = 0, ack = 0;
    wire normal_led, warning_led, alarm, sprinkler;
    wire [2:0] state;
    integer pass = 0, total = 0, i, streak = 0, violations = 0;
    reg prev_spr = 0;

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

    task step(input integer n);  // advance n rising clock edges
        integer k;
        begin
            for (k = 0; k < n; k = k + 1) begin
                @(posedge clk);
                #1;
            end
        end
    endtask

    task check(
        input [8*40:1] name,
        input [2:0]    exp_state,
        input          exp_alarm,
        input          exp_spr
    );
        begin
            total = total + 1;
            if (state === exp_state && alarm === exp_alarm && sprinkler === exp_spr) begin
                pass = pass + 1;
                $display("T%02d PASS %0s state=%b alarm=%b sprinkler=%b",
                         total, name, state, alarm, sprinkler);
            end else begin
                $display("T%02d FAIL %0s state=%b alarm=%b sprinkler=%b (exp %b %b %b)",
                         total, name, state, alarm, sprinkler,
                         exp_state, exp_alarm, exp_spr);
            end
        end
    endtask

    task restart;
        begin
            {smoke, heat, flame, manual_call, ack} = 5'b00000;
            reset = 1;
            step(1);
            reset = 0;
        end
    endtask

    initial begin
        // All eight sensor combinations, one edge after reset
        for (i = 0; i < 8; i = i + 1) begin
            restart;
            {smoke, heat, flame} = i[2:0];
            step(1);
            $display("COMB %b%b%b any=%b confirm=%b state=%b warn=%b alarm=%b",
                     smoke, heat, flame, dut.any_det, dut.confirm,
                     state, warning_led, alarm);
        end

        // 17 directed test cases (T01 - T17)
        restart;
        check("reset gives normal", 3'b000, 1'b0, 1'b0);

        smoke = 1; step(6);
        check("single sensor only warns", 3'b001, 1'b0, 1'b0);

        smoke = 0; step(1);
        check("warning clears", 3'b000, 1'b0, 1'b0);

        smoke = 1; heat = 1; step(3);
        check("three edges: no water yet", 3'b010, 1'b1, 1'b0);

        smoke = 0; heat = 0; step(1);
        check("transient is rejected", 3'b000, 1'b0, 1'b0);

        smoke = 1; heat = 1; step(4);
        check("fourth edge: water on", 3'b011, 1'b1, 1'b1);

        smoke = 0; step(2);
        check("one sensor keeps water on", 3'b011, 1'b1, 1'b1);

        heat = 0; step(1);
        check("all clear: cooldown", 3'b100, 1'b1, 1'b1);

        flame = 1; step(1);
        check("re-ignition during cooldown", 3'b011, 1'b1, 1'b1);

        flame = 0; step(5);
        check("cooldown not yet complete", 3'b100, 1'b1, 1'b1);

        step(1);
        check("water stops, alarm held", 3'b101, 1'b1, 1'b0);

        smoke = 1; ack = 1; step(2);
        check("ack ignored while smoke present", 3'b101, 1'b1, 1'b0);

        smoke = 0; step(1);
        check("ack returns to normal", 3'b000, 1'b0, 1'b0);

        ack = 0; manual_call = 1; step(8);
        check("manual call: alarm, no water", 3'b010, 1'b1, 1'b0);

        manual_call = 0; step(1);
        check("manual call released", 3'b000, 1'b0, 1'b0);

        heat = 1; flame = 1; step(4);
        check("heat and flame: water on", 3'b011, 1'b1, 1'b1);

        reset = 1; step(1); reset = 0;
        check("reset during sprinkling", 3'b000, 1'b0, 1'b0);

        // Random stimulus: check safety properties on every edge
        restart;
        for (i = 0; i < 5000; i = i + 1) begin
            @(negedge clk);
            {smoke, heat, flame} = $random;
            manual_call = ($random % 16 == 0);
            ack         = ($random % 4 == 0);
            @(posedge clk);
            #1;
            streak = dut.confirm ? streak + 1 : 0;
            if (sprinkler && !alarm) violations = violations + 1;
            if (sprinkler && !prev_spr && streak < 4) violations = violations + 1;
            prev_spr = sprinkler;
        end

        $display("SUMMARY %0d/%0d directed tests passed", pass, total);
        $display("RANDOM 5000 cycles, safety violations = %0d", violations);
        $finish;
    end
endmodule
