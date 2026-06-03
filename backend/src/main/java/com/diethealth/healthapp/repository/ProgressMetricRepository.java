package com.diethealth.healthapp.repository;

import com.diethealth.healthapp.model.ProgressMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProgressMetricRepository extends JpaRepository<ProgressMetric, Long> {
    List<ProgressMetric> findByUserIdOrderByDateRecordedDesc(Integer userId);
}
