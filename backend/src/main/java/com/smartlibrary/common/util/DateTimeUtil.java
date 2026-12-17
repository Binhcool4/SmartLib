package com.smartlibrary.common.util;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

public final class DateTimeUtil {

    private DateTimeUtil() {
    }

    public static Instant addDays(Instant base, long days) {
        return base.plus(days, ChronoUnit.DAYS);
    }
}
