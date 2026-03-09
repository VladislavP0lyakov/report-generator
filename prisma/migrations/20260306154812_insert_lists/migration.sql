INSERT INTO report_state (id, name, description) VALUES
(1, 'IN_PROGRESS', 'Отчет ожидает создания'),
(2, 'CREATED', 'Отчет создан'),
(3, 'FAILED', 'При создании отчета произошла ошибка');

INSERT INTO template_type (id, name_output, name_input, description) VALUES
(1, 'XLSX', 'XLSX', 'Табличный формат'),
(2, 'PDF', 'HTML', 'Шаблон отчета в формате PDF. Формируется на основе HTML верстки');