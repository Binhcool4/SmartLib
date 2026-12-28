package com.smartlibrary.catalog.service;

import com.smartlibrary.catalog.dto.CategoryDto;
import com.smartlibrary.catalog.dto.CategoryRequest;
import com.smartlibrary.catalog.entity.Category;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.catalog.repository.CategoryRepository;
import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final BookRepository bookRepository;

    @Transactional(readOnly = true)
    public List<CategoryDto> getAll() {
        return categoryRepository.findAll(Sort.by("name").ascending()).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public CategoryDto create(CategoryRequest request) {
        String name = request.getName().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw BusinessException.conflict("CATEGORY_ALREADY_EXISTS", "Danh mục '" + name + "' đã tồn tại");
        }
        Category category = Category.builder()
                .name(name)
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .build();
        return toDto(categoryRepository.save(category));
    }

    @Transactional
    public CategoryDto update(Long id, CategoryRequest request) {
        Category category = findByIdOrThrow(id);
        String name = request.getName().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw BusinessException.conflict("CATEGORY_ALREADY_EXISTS", "Danh mục '" + name + "' đã tồn tại");
        }
        category.setName(name);
        category.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        return toDto(categoryRepository.save(category));
    }

    @Transactional
    public void delete(Long id) {
        Category category = findByIdOrThrow(id);
        long bookCount = bookRepository.countByCategoryId(id);
        if (bookCount > 0) {
            throw BusinessException.unprocessable(
                    "CATEGORY_HAS_BOOKS",
                    "Không thể xóa danh mục đang chứa " + bookCount + " đầu sách"
            );
        }
        categoryRepository.delete(category);
    }

    public Category findByIdOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục với ID: " + id));
    }

    private CategoryDto toDto(Category category) {
        return CategoryDto.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .bookCount(bookRepository.countByCategoryId(category.getId()))
                .build();
    }
}
