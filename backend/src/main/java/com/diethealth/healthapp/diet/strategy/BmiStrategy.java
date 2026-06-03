package com.diethealth.healthapp.diet.strategy;

import java.math.BigDecimal;

public interface BmiStrategy {
    Double calculate(BigDecimal weightKg, BigDecimal heightCm);
}
