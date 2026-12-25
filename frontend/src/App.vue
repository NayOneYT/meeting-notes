<script setup lang="ts">
import "vue-sonner/style.css"

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpIcon,
  CalendarDays,
  Check,
  CircleCheck,
  CircleX,
  Copy,
  LoaderCircle,
  RefreshCw,
  Rocket,
  SquareCheck,
  SquarePen,
  SquareText,
  User
} from "@lucide/vue"
import { useLocalStorage } from "@vueuse/core"
import { computed, nextTick, ref } from "vue"
import { toast, Toaster } from "vue-sonner"

import { api } from "./api"
import guide1Desk from "./assets/guide-1-desk.webp"
import guide1Mob from "./assets/guide-1-mob.webp"
import guide2Desk from "./assets/guide-2-desk.webp"
import guide2Mob from "./assets/guide-2-mob.webp"
import { GUIDE_EXAMPLE_TEXT, GUIDE_STEPS_TEXT } from "./constants"
import type { Task } from "./types"

const displaysGuide = ref(true)
const guideStep = ref<1 | 2 | 3>(1)
const isCopying = ref(false)
const dontShowGuideNextTimeCheckbox = ref(false)
const dontShowGuideNextTime = useLocalStorage("dontShowGuideNextTime", false)
const guideStepTransitionDirection = ref<"backward" | "forward">("backward")
const preloadedGuideImages: HTMLImageElement[] = []
const areGuideImagesLoaded = ref(false)

// Предварительно загружаем изображения гайда, чтобы избежать задержки их отображения
function preloadGuideImage(src: string) {
  const image = new Image()
  image.src = src
  preloadedGuideImages.push(image)
  return image.decode()
}

if (!dontShowGuideNextTime.value) {
  Promise.all([
    preloadGuideImage(guide1Desk),
    preloadGuideImage(guide1Mob),
    preloadGuideImage(guide2Desk),
    preloadGuideImage(guide2Mob)
  ]).then(() => (areGuideImagesLoaded.value = true))
}

function goToPreviousStep() {
  guideStepTransitionDirection.value = "backward"
  switch (guideStep.value) {
    case 2:
      guideStep.value = 1
      break
    case 3:
      guideStep.value = 2
      break
  }
}

function goToNextStep() {
  guideStepTransitionDirection.value = "forward"
  switch (guideStep.value) {
    case 1:
      guideStep.value = 2
      break
    case 2:
      guideStep.value = 3
      break
    case 3:
      preloadedGuideImages.length = 0
      dontShowGuideNextTime.value = dontShowGuideNextTimeCheckbox.value
      displaysGuide.value = false
  }
}

async function copyExample() {
  try {
    isCopying.value = true
    await navigator.clipboard.writeText(GUIDE_EXAMPLE_TEXT)
    toast.success("Пример успешно скопирован!")
  } catch {
    toast.error("Не удалось скопировать пример.")
  } finally {
    isCopying.value = false
  }
}

const MAX_TEXTAREA_ROWS = 6
const MIN_LENGTH = 50
const MAX_LENGTH = 30000

const stage = ref<"writing" | "loading" | "success" | "error">("writing")

const isMultiline = ref(false)
const textarea = ref("")
const textareaRef = ref<HTMLTextAreaElement>()
const transcript = computed(() => textarea.value.trim())
const hasTextareaScrollbar = ref(false)

const summary = ref<string>()
const tasks = ref<Task[]>()
const tasksRef = ref<HTMLDivElement>()
const hasTasksScrollbar = ref(false)

async function onInput() {
  if (!textareaRef.value) return

  textareaRef.value.style.overflowY = "hidden"
  textareaRef.value.style.height = "auto"
  hasTextareaScrollbar.value = false

  if (isMultiline.value) {
    isMultiline.value = false
    await nextTick()
    if (textareaRef.value.scrollHeight > textareaRef.value.clientHeight) {
      isMultiline.value = true
      await nextTick()
    }
  }

  if (textareaRef.value.scrollHeight > textareaRef.value.clientHeight) {
    if (!isMultiline.value) isMultiline.value = true

    const styles = getComputedStyle(textareaRef.value)
    const maxHeight =
      parseFloat(styles.lineHeight) * MAX_TEXTAREA_ROWS +
      parseFloat(styles.paddingTop) +
      parseFloat(styles.paddingBottom)

    if (textareaRef.value.scrollHeight <= maxHeight) {
      textareaRef.value.style.height = `${textareaRef.value.scrollHeight}px`
      hasTextareaScrollbar.value = false
    } else {
      textareaRef.value.style.height = `${maxHeight}px`
      textareaRef.value.style.overflowY = "auto"
      hasTextareaScrollbar.value = true
    }
  }
}

async function onSubmit() {
  if (transcript.value.length < MIN_LENGTH) {
    toast.warning(`Расшифровка должна содержать не менее ${MIN_LENGTH} символов.`)
    return
  }
  if (transcript.value.length > MAX_LENGTH) {
    toast.warning(`Расшифровка должна содержать не более ${MAX_LENGTH} символов.`)
    return
  }
  try {
    stage.value = "loading"
    const result = await api.summarization(transcript.value)
    if (result.success) {
      summary.value = result.summary!
      tasks.value = result.tasks
      stage.value = "success"
      await nextTick()
      if (!tasksRef.value) return
      if (tasksRef.value.scrollHeight > tasksRef.value.clientHeight) {
        hasTasksScrollbar.value = true
      } else hasTasksScrollbar.value = false
    } else {
      stage.value = "error"
    }
  } catch {
    toast.error("Что-то пошло не так, попробуйте позже.")
    stage.value = "writing"
  }
}

function edit() {
  stage.value = "writing"
}

function rewrite() {
  textarea.value = ""
  isMultiline.value = false
  hasTextareaScrollbar.value = false
  if (textareaRef.value) textareaRef.value.style.height = "auto"
  stage.value = "writing"
}
</script>

<template>
  <Toaster rich-colors position="top-center" :close-button="true" close-button-position="top-right" theme="dark" />
  <main class="relative flex flex-wrap justify-center items-center content-center min-h-dvh p-2">
    <!-- Фон блики -->
    <div class="hidden xl:block fixed -z-1 top-1/3 -right-40 size-125 rounded-full bg-[#13d373]/5 blur-[125px]" />
    <div class="hidden xl:block fixed -z-1 -bottom-40 left-0 w-175 h-100 rounded-full bg-[#13d373]/5 blur-[140px]" />

    <!-- Фон сетка -->
    <div class="-z-1 absolute inset-0 opacity-3 bg-grid" />

    <Transition name="guide" mode="out-in">
      <!-- Загрузка картинок гайда -->
      <div v-if="!dontShowGuideNextTime && displaysGuide && !areGuideImagesLoaded">
        <LoaderCircle class="size-12 text-[#13d373] animate-spin" />
      </div>

      <!-- Гайд -->
      <div
        v-else-if="!dontShowGuideNextTime && displaysGuide"
        v-show="areGuideImagesLoaded"
        class="relative w-full md:w-190 flex flex-col bg-[#131313] border border-[#292929] rounded-[14px] md:rounded-[16.5px] px-4 md:px-4.75 py-3 md:py-3.5"
      >
        <p class="flex flex-row items-center gap-1.5 md:gap-2">
          <Rocket class="size-8 md:size-10 text-[#13d373]" />
          <span class="text-xl md:text-2xl"> Быстрый старт</span>
        </p>
        <Transition :name="`guide-step-${guideStepTransitionDirection}`" mode="out-in">
          <div :key="guideStep">
            <p class="mt-1.5 md:mt-2 text-lg md:text-xl leading-4 md:leading-normal">
              Шаг {{ guideStep }} - {{ GUIDE_STEPS_TEXT[guideStep - 1]?.title }}
            </p>
            <p class="my-1.5 md:my-2 text-sm md:text-base leading-4 md:leading-normal">
              {{ GUIDE_STEPS_TEXT[guideStep - 1]?.description }}
            </p>
            <!-- Шаг 1 -->
            <div v-if="guideStep === 1">
              <img
                :src="guide1Mob"
                alt="Гайд шаг 1 (моб)"
                class="block md:hidden w-full max-w-96 mx-auto border border-[#292929] rounded-[7px]"
              />
              <img
                :src="guide1Desk"
                alt="Гайд шаг 1 (деск)"
                class="hidden md:block border border-[#292929] rounded-[9.5px]"
              />
            </div>

            <!-- Шаг 2 -->
            <div v-else-if="guideStep === 2">
              <img
                :src="guide2Mob"
                alt="Гайд шаг 2 (моб)"
                class="block md:hidden w-full max-w-96 mx-auto border border-[#292929] rounded-[7px]"
              />
              <img
                :src="guide2Desk"
                alt="Гайд шаг 2 (деск)"
                class="hidden md:block border border-[#292929] rounded-[9.5px]"
              />
            </div>

            <!-- Шаг 3 -->
            <div v-else-if="guideStep === 3">
              <div
                class="bg-[#090909] px-2 md:px-2.75 py-1.5 md:py-2 flex flex-col border border-[#292929] rounded-[7px] md:rounded-[9.5px]"
              >
                <p class="text-lg md:text-xl flex items-center">
                  <SquareText class="size-8 md:size-10 pr-2 md:pr-3 text-[#13d373]" />
                  <span>Пример</span>
                  <button
                    :disabled="isCopying"
                    class="ml-auto bg-[#131313] text-[#13d373] cursor-pointer rounded-full p-1.75 md:p-2 border border-[#292929] hover:border-[#13d373] focus-visible:border-[#13d373] transition-all duration-200"
                    title="Скопировать"
                    @click="copyExample"
                  >
                    <Copy class="size-4 md:size-4.5" />
                  </button>
                </p>
                <p class="mt-1 md:mt-1.5 text-sm md:text-base leading-4 md:leading-normal text-justify">
                  {{ GUIDE_EXAMPLE_TEXT }}
                </p>
              </div>
              <label class="group flex mt-1.5 md:mt-2 items-center gap-1.5 font-medium cursor-pointer">
                <input v-model="dontShowGuideNextTimeCheckbox" type="checkbox" class="peer sr-only" />
                <div
                  class="flex items-center size-4.25 bg-[#090909] rounded-[4.25px] border border-[#292929] text-black transition-all duration-200 peer-focus-visible:border-[#13d373] group-hover:border-[#13d373] peer-checked:border-[#13d373] peer-focus-visible:shadow-[0_0_6px_#13d373] group-hover:shadow-[0_0_6px_#13d373] peer-checked:bg-[#13d373]"
                >
                  <Check class="stroke-4 -mb-px" />
                </div>
                <span class="text-sm leading-4 md:leading-normal">Не показывать при следующем посещении</span>
              </label>
            </div>

            <!-- Кнопки смены шага -->
            <div class="flex flex-col sm:flex-row justify-center items-center gap-1.5 sm:gap-10 mt-1.5 md:mt-2">
              <button
                v-if="guideStep !== 1"
                class="flex justify-center items-center min-w-60 md:min-w-70 select-none cursor-pointer text-sm md:text-base px-3.5 md:px-4 py-2.25 md:py-2.75 border border-[#292929] rounded-full gap-0.75 md:gap-1 hover:border-[#13d373] focus-visible:border-[#13d373] transition-all duration-200"
                @click="goToPreviousStep"
              >
                <ArrowLeft class="size-5 md:size-6 text-[#13d373]" />
                <span>Назад</span>
              </button>
              <button
                class="flex justify-center items-center min-w-60 md:min-w-70 select-none cursor-pointer text-sm md:text-base text-black font-bold px-4.5 md:px-5 py-2.5 md:py-3 rounded-full gap-0.75 md:gap-1 bg-[#13d373] hover:shadow-[0_0_6px_#13d373] focus-visible:shadow-[0_0_6px_#13d373] transition-all duration-200"
                @click="goToNextStep"
              >
                <span>{{ guideStep === 3 ? "Начать работу" : "Далее" }}</span>
                <ArrowRight class="size-5 md:size-6 text-black" />
              </button>
            </div>
          </div>
        </Transition>
      </div>

      <!-- Основной экран -->
      <div v-else class="w-full md:w-190 text-center flex flex-col">
        <p class="text-xl md:text-2xl -mt-6.5 md:-mt-9">Что было на встрече?</p>
        <div
          class="relative mt-5 md:mt-8 flex bg-[#131313] gap-1.5 md:gap-2 border border-[#292929] rounded-[26px] overflow-hidden"
          :class="isMultiline ? 'flex-col' : ''"
        >
          <textarea
            ref="textareaRef"
            v-model="textarea"
            :disabled="stage !== 'writing'"
            placeholder="Расшифровка встречи"
            rows="1"
            class="w-full resize-none pt-3.5 leading-5 md:leading-normal scrollbar-thumb-[#292929] placeholder:select-none placeholder:text-[#ffffff66] scrollbar-thin"
            :class="[isMultiline ? 'px-6.5' : 'pl-6.5', !hasTextareaScrollbar ? 'pb-3.5' : '']"
            @keydown.enter.exact.prevent="onSubmit"
            @input="onInput"
          />
          <button
            :disabled="stage !== 'writing'"
            :class="isMultiline ? 'self-end mb-2' : 'self-center'"
            class="bg-[#13d373] text-black not-disabled:cursor-pointer rounded-full mr-2 p-1.5 hover:shadow-[0_0_6px_#13d373] focus-visible:shadow-[0_0_6px_#13d373] transition-all duration-200"
            @click="onSubmit"
          >
            <ArrowUpIcon class="size-6" />
          </button>
          <!-- Блюр шторка поля ввода -->
          <div
            v-if="hasTextareaScrollbar"
            class="absolute inset-0 z-10 pointer-events-none rounded-[inherit] inset-shadow-[0_22px_11px_-7px_#131313] md:inset-shadow-[0_26px_13px_-8px_#131313] transition-all duration-500"
            :class="stage === 'writing' ? 'opacity-100' : 'opacity-0'"
          />
        </div>
        <p
          class="self-start text-sm md:text-base ml-6.5 mt-0.5 md:mt-0.75 transition-all duration-200"
          :class="transcript.length < MIN_LENGTH || transcript.length > MAX_LENGTH ? 'text-red-500' : 'text-[#13d373]'"
        >
          {{ transcript.length }}
          <span class="text-[#ffffff66]"> / {{ MAX_LENGTH }}</span>
        </p>
      </div>
    </Transition>

    <!-- Блюр основного экрана -->
    <div
      class="absolute flex flex-col items-center justify-center inset-0 backdrop-blur-md p-2 bg-[#090909]/75 transition-all duration-500"
      :class="stage === 'writing' ? '-z-1 opacity-0' : 'z-0 opacity-100'"
    >
      <!-- Загрузка -->
      <LoaderCircle v-if="stage === 'loading'" class="size-12 text-[#13d373] animate-spin" />

      <!-- Результаты -->
      <Transition name="result">
        <div v-if="stage === 'success' || stage === 'error'" class="w-full md:w-190 text-center overflow-y-auto">
          <!-- Статус с описанием -->
          <p class="text-xl md:text-2xl font-medium flex justify-center items-center">
            <CircleCheck v-if="stage === 'success'" stroke-width="1.5" class="size-8 md:size-10 text-[#13d373]" />
            <CircleX v-if="stage === 'error'" stroke-width="1.5" class="size-8 md:size-10 text-red-500" />
            <span class="ml-1 md:ml-1.5">{{ stage === "success" ? "Готово!" : "Ошибка!" }}</span>
          </p>
          <p class="text-sm md:text-base leading-4 md:leading-normal text-[#ffffff66]">
            <span v-if="stage === 'success'">Мы успешно обработали вашу расшифровку встречи.</span>
            <span v-if="stage === 'error'">Нам не удалось обработать вашу расшифровку встречи.</span>
          </p>

          <!-- Резюме встречи -->
          <div
            v-if="stage === 'success'"
            class="flex flex-col bg-[#131313] border border-[#292929] rounded-[14px] md:rounded-[16.5px] px-4 md:px-4.75 pt-1.5 md:pt-2 pb-3 md:pb-3.5 mt-1.5 md:mt-2"
          >
            <p class="text-lg md:text-xl flex items-center">
              <SquareText class="size-8 md:size-10 pr-2 md:pr-3 text-[#13d373]" />
              <span>Резюме встречи</span>
            </p>
            <p
              lang="ru"
              class="max-h-14 md:max-h-40 overflow-y-auto md:overflow-y-hidden scrollbar-thumb-[#292929] scrollbar-thin text-sm md:text-base text-justify hyphens-auto leading-4 md:leading-normal"
            >
              {{ summary }}
            </p>
          </div>

          <!-- Задачи -->
          <div
            v-if="stage === 'success'"
            class="flex flex-col bg-[#131313] border border-[#292929] rounded-[14px] md:rounded-[16.5px] pt-1.5 md:pt-2 pb-3 md:pb-3.5 mt-1.5 md:mt-2 overflow-hidden"
            :class="hasTasksScrollbar ? 'pl-4 md:pl-4.75' : 'px-4 md:px-4.75'"
          >
            <p class="text-lg md:text-xl flex items-center">
              <SquareCheck class="size-8 md:size-10 pr-2 md:pr-3 text-[#13d373]" />
              <span>Задачи</span>
            </p>
            <p v-if="tasks?.length === 0" class="text-sm md:text-base text-start text-[#ffffff66]">
              На встрече не было поставлено конкретных задач.
            </p>
            <div
              v-else
              ref="tasksRef"
              class="max-h-48 md:max-h-80 overflow-y-auto scrollbar-thumb-[#292929] scrollbar-thin"
              :class="hasTasksScrollbar ? 'mr-5 md:mr-6 xl:pr-6 xl:mr-0' : 'pr-5 md:pr-6 xl:mr-6 xl:pr-0'"
            >
              <p
                v-for="(task, index) in tasks"
                :key="index"
                lang="ru"
                class="grid grid-cols-20 min-w-120 text-sm md:text-base leading-4 md:leading-normal not-last:mb-1.5 md:not-last:mb-2 gap-2 sm:gap-3 xl:gap-4 hyphens-auto"
              >
                <span class="col-span-1">{{ index + 1 }}</span>
                <span class="col-start-2 col-span-10 text-justify">{{ task.description }}</span>
                <span class="col-start-12 col-span-4 flex justify-start">
                  <User class="size-4 md:size-5 text-[#13d373] mr-0.5 md:mr-1 shrink-0" />
                  <span v-if="task.assignee" class="md:-mt-0.5">{{ task.assignee }}</span>
                  <span v-else class="text-xl md:text-2xl -mt-2 md:-mt-2.25">—</span>
                </span>
                <span class="col-start-16 col-span-5 flex justify-start text-justify">
                  <CalendarDays class="size-4 md:size-5 text-[#13d373] mr-1 md:mr-1.5 shrink-0" />
                  <span v-if="task.deadline" class="-mt-px md:-mt-1">{{ task.deadline }}</span>
                  <span v-else class="text-xl md:text-2xl -mt-2 md:-mt-2.25">—</span>
                </span>
              </p>
            </div>
          </div>

          <!-- Кнопки продолжения работы -->
          <div class="flex flex-col sm:flex-row justify-center items-center gap-1.5 sm:gap-10 mt-1.5 md:mt-2">
            <button
              class="flex justify-center items-center min-w-60 md:min-w-70 select-none cursor-pointer text-sm md:text-base px-3.5 md:px-4 py-2.25 md:py-2.75 border border-[#292929] rounded-full gap-1.5 md:gap-2 hover:border-[#13d373] focus-visible:border-[#13d373] transition-all duration-200"
              @click="edit"
            >
              <SquarePen class="size-4.5 md:size-5.5 text-[#13d373]" />
              <span>Изменить расшифровку</span>
            </button>
            <button
              class="flex justify-center items-center min-w-60 md:min-w-70 select-none cursor-pointer text-sm md:text-base text-black font-bold px-4.5 md:px-5 py-2.5 md:py-3 rounded-full gap-1 md:gap-1.5 bg-[#13d373] hover:shadow-[0_0_6px_#13d373] focus-visible:shadow-[0_0_6px_#13d373] transition-all duration-200"
              @click="rewrite"
            >
              <RefreshCw class="size-4.5 md:size-5.5 text-black" />
              <span>Новая расшифровка</span>
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </main>
</template>

<style scoped>
.guide-step-backward-enter-active,
.guide-step-forward-enter-active,
.guide-enter-active {
  transition:
    transform 0.1s ease-out,
    opacity 0.1s ease-out;
}

.guide-step-backward-leave-active,
.guide-step-forward-leave-active,
.guide-leave-active {
  transition:
    transform 0.1s ease-in,
    opacity 0.1s ease-in;
}

.guide-step-backward-enter-from {
  transform: translateX(-15px);
  opacity: 0.5;
}

.guide-step-backward-leave-to {
  transform: translateX(15px);
  opacity: 0.5;
}

.guide-step-forward-enter-from {
  transform: translateX(15px);
  opacity: 0.5;
}

.guide-step-forward-leave-to {
  transform: translateX(-15px);
  opacity: 0.5;
}

.guide-enter-from,
.guide-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.result-enter-active,
.result-leave-active {
  transition: opacity 0.5s ease;
}

.result-enter-from,
.result-leave-to {
  opacity: 0;
}
</style>
