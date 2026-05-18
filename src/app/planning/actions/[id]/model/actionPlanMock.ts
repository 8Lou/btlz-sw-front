// Флаг моков «Плана действий» (см. .rules/MOCKS.md).
// По умолчанию ВСЕГДА false — в dev/production моковые данные не активны.
// true включают ТОЛЬКО локально для демо: тогда useTaskFirstSeen раздаёт
// разброс дат «появления», а useTaskComments — стартовые комментарии.
// TEMP: перенести на бэк — после готовности API статусы/комментарии/«появилась»
// приходят из wb_action_plan_task_state, флаг и сиды удаляются.
export const USE_ACTION_PLAN_MOCK = false;
