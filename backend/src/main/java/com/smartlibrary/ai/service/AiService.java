package com.smartlibrary.ai.service;

import com.smartlibrary.ai.repository.SummaryCacheRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AiService {
    private final SummaryCacheRepository summaryCacheRepository;
}
