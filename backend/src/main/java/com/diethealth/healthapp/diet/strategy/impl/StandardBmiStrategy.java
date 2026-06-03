package com.diethealth.healthapp.diet.strategy.impl;

import com.diethealth.healthapp.diet.strategy.BmiStrategy;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component // Spring singleton bean
public class StandardBmiStrategy implements BmiStrategy {
    @Override
    public Double calculate(BigDecimal weightKg, BigDecimal heightCm) {
        if (weightKg == null || heightCm == null || heightCm.doubleValue() == 0.0) return null;
        double heightM = heightCm.doubleValue() / 100.0;
        return weightKg.doubleValue() / (heightM * heightM);
        // same as your old private method
    }
}
