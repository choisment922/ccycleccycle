/** 설문. 한 화면에 질문 하나씩 보여 준다. */

import { DAEJEON_CENTER, SERVICE_RADIUS_KM } from '../config.js';
import { CATEGORIES } from '../data/places.js';
import { CURRENT_LOCATION_ID, START_POINTS } from '../data/startPoints.js';
import { distanceBetween } from '../domain/geo.js';
import { localized, t } from '../i18n/index.js';
import { getCurrentPosition } from '../services/location.js';
import { getDraft, updateDraft } from '../state/courses.js';
import { updateSetting } from '../state/settings.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';

const DEFAULT_ANSWERS = { startId: null, interests: [], effort: null, tripLength: null, shape: null };

const choices = (question, values) =>
  values.map((value) => ({ value, label: t(`survey.${question}.${value}`), help: t(`survey.${question}.${value}.help`) }));

const QUESTIONS = [
  {
    key: 'startId',
    title: () => t('survey.start.question'),
    options: () => [
      { value: CURRENT_LOCATION_ID, label: t('survey.start.here'), wide: true },
      ...START_POINTS.map((point) => ({ value: point.id, label: localized(point.name) })),
    ],
    validate: checkCurrentLocation,
  },
  {
    key: 'interests',
    multiple: true,
    title: () => t('survey.interests.question'),
    help: () => t('survey.interests.help'),
    options: () => CATEGORIES.map((category) => ({ value: category, label: t(`category.${category}`), icon: category })),
  },
  { key: 'effort', title: () => t('survey.effort.question'), options: () => choices('effort', ['flat', 'gentle', 'any']) },
  { key: 'tripLength', title: () => t('survey.time.question'), options: () => choices('time', ['short', 'half', 'full']) },
  { key: 'shape', title: () => t('survey.shape.question'), options: () => choices('shape', ['loop', 'oneway']) },
];

/** 현재 위치를 골랐다면 실제로 쓸 수 있는지 먼저 확인한다. 문제가 있으면 안내 문구를 돌려준다. */
async function checkCurrentLocation(startId, showStatus) {
  if (startId !== CURRENT_LOCATION_ID) return null;
  showStatus(t('survey.start.locating'));
  try {
    const position = await getCurrentPosition();
    const isInside = distanceBetween(position, DAEJEON_CENTER) <= SERVICE_RADIUS_KM * 1000;
    return isInside ? null : t('survey.start.outside');
  } catch {
    return t('survey.start.denied');
  }
}

export function renderSurvey(container) {
  const previous = getDraft().preferences;
  const answers = { ...DEFAULT_ANSWERS, ...previous, startId: previous ? getDraft().startId : null };
  let isActive = true;

  const finish = () => {
    const { startId, shape, ...rest } = answers;
    updateDraft({ startId, shape, preferences: { ...rest, shape }, placeIds: [] });
    updateSetting('effort', answers.effort);
    location.hash = '#/recommend?fresh=1';
  };

  const showIntro = () => {
    container.replaceChildren(
      h(
        'section',
        { class: 'survey survey--intro' },
        h('h1', { class: 'survey__intro' }, t('survey.intro')),
        h('p', { class: 'muted' }, t('survey.introNote')),
        h('button', { class: 'button button--dark survey__start', type: 'button', onClick: () => showQuestion(0) }, t('survey.start'), icon('right')),
      ),
    );
  };

  const showQuestion = (index) => {
    const question = QUESTIONS[index];
    const isLast = index === QUESTIONS.length - 1;
    const status = h('p', { class: 'survey__status', role: 'status' });
    const isSelected = (value) => (question.multiple ? answers[question.key].includes(value) : answers[question.key] === value);

    const goNext = async () => {
      const problem = await question.validate?.(answers[question.key], (text) => (status.textContent = text));
      if (!isActive || !status.isConnected) return;
      if (problem) {
        answers[question.key] = null;
        status.textContent = problem;
        refresh();
        return;
      }
      if (isLast) finish();
      else showQuestion(index + 1);
    };

    const select = (value) => {
      if (question.multiple) {
        const current = answers[question.key];
        answers[question.key] = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
      } else {
        answers[question.key] = value;
      }
      status.textContent = '';
      refresh();
    };

    const optionButtons = question.options().map((option) =>
      h(
        'button',
        { class: `option ${option.wide ? 'option--wide' : ''}`, type: 'button', 'data-value': option.value, onClick: () => select(option.value) },
        option.icon && icon(option.icon),
        h('span', { class: 'option__label' }, option.label),
        option.help && h('span', { class: 'option__help' }, option.help),
      ),
    );
    const nextButton = h('button', { class: 'button button--primary button--wide', type: 'button', onClick: goNext }, t(isLast ? 'survey.finish' : 'survey.next'));

    const refresh = () => {
      optionButtons.forEach((button) => button.setAttribute('aria-pressed', String(isSelected(button.dataset.value))));
      nextButton.disabled = !question.multiple && answers[question.key] === null;
    };

    const heading = h('h1', { class: 'survey__question', tabindex: '-1' }, question.title());
    container.replaceChildren(
      h(
        'section',
        { class: 'survey' },
        h(
          'div',
          { class: 'survey__top' },
          h('button', { class: 'text-button', type: 'button', onClick: () => (index === 0 ? showIntro() : showQuestion(index - 1)) }, icon('left'), t('app.back')),
          h('span', {}, t('survey.progress', { current: index + 1, total: QUESTIONS.length })),
        ),
        h('progress', { class: 'survey__progress', max: QUESTIONS.length, value: index + 1, 'aria-hidden': 'true' }),
        heading,
        question.help && h('p', { class: 'muted survey__help' }, question.help()),
        h('div', { class: 'options', role: 'group' }, optionButtons),
        status,
        nextButton,
      ),
    );
    refresh();
    scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  };

  showIntro();
  return () => {
    isActive = false;
  };
}
