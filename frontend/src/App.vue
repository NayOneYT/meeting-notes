<script setup lang="ts">
import "vue-sonner/style.css"

import {
  ArrowUpIcon,
  CalendarDays,
  CircleCheck,
  CircleX,
  LoaderCircle,
  RefreshCw,
  SquareCheck,
  SquarePen,
  SquareText,
  User
} from "@lucide/vue"
import { computed, nextTick, ref } from "vue"
import { toast, Toaster } from "vue-sonner"

import { api } from "./api"
import type { Task } from "./types"

const MAX_TEXTAREA_ROWS = 6
const MIN_LENGTH = 50
const MAX_LENGTH = 3000

const isMultiline = ref(false)
const textarea = ref("")
const textareaRef = ref<HTMLTextAreaElement>()
const transcript = computed(() => textarea.value.trim())
const hasTextareaScrollbar = ref(false)
const stage = ref<"writing" | "loading" | "success" | "error">("writing")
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

    <!-- Начальный экран -->
    <div class="w-full md:w-190 text-center flex flex-col">
      <p class="text-xl md:text-2xl -mt-6.5 md:-mt-9">Что было на встрече?</p>
      <div
        class="relative mt-5 md:mt-8 flex bg-[#131313] gap-1.5 md:gap-2 border border-[#292929] rounded-[22px] md:rounded-[26px] overflow-hidden"
        :class="isMultiline ? 'flex-col' : ''"
      >
        <textarea
          ref="textareaRef"
          v-model="textarea"
          :disabled="stage !== 'writing'"
          placeholder="Расшифровка встречи"
          rows="1"
          class="w-full resize-none text-sm md:text-base py-3 md:py-3.5 scrollbar-thumb-[#292929] leading-5 md:leading-normal placeholder:select-none placeholder:text-[#ffffff66] scrollbar-thin"
          :class="isMultiline ? 'px-5.5 md:px-6.5' : 'pl-5.5 md:pl-6.5'"
          @keydown.enter.exact.prevent="onSubmit"
          @input="onInput"
        />
        <button
          :disabled="stage !== 'writing'"
          :class="isMultiline ? 'self-end mb-1.5 md:mb-2' : 'self-center'"
          class="bg-[#13d373] text-black not-disabled:cursor-pointer rounded-full mr-1.5 md:mr-2 p-1.25 md:p-1.5 hover:shadow-[0_0_6px_#13d373] focus-visible:shadow-[0_0_6px_#13d373] transition-all duration-200"
          @click="onSubmit"
        >
          <ArrowUpIcon class="size-5.5 md:size-6" />
        </button>
        <!-- Блюр шторка поля ввода -->
        <div
          v-if="hasTextareaScrollbar"
          class="absolute inset-0 z-10 pointer-events-none rounded-[inherit] inset-shadow-[0_22px_11px_-7px_#131313] md:inset-shadow-[0_26px_13px_-8px_#131313] transition-all duration-500"
          :class="stage === 'writing' ? 'opacity-100' : 'opacity-0'"
        />
      </div>
      <p
        class="self-start text-sm md:text-base ml-5.5 md:ml-6.5 mt-0.5 md:mt-1 transition-all duration-200"
        :class="transcript.length < MIN_LENGTH || transcript.length > MAX_LENGTH ? 'text-red-500' : 'text-[#13d373]'"
      >
        {{ transcript.length }}
        <span class="text-[#ffffff66]"> / 3000</span>
      </p>
    </div>

    <!-- Фон блюр -->
    <div
      class="absolute flex flex-col items-center justify-center inset-0 backdrop-blur-md p-2 bg-[#090909]/75 transition-all duration-500"
      :class="stage === 'writing' ? '-z-1 opacity-0' : 'z-0 opacity-100'"
    >
      <!-- Загрузка -->
      <LoaderCircle v-if="stage === 'loading'" class="size-12 text-[#13d373] animate-spin" />

      <Transition name="result">
        <!-- Результаты -->
        <div v-if="stage === 'success' || stage === 'error'" class="w-full md:w-190 text-center overflow-y-auto">
          <!-- Статус с описанием -->
          <p class="text-xl md:text-2xl font-medium flex justify-center items-center">
            <CircleCheck v-if="stage === 'success'" stroke-width="1.5" class="size-8 md:size-10 text-[#13d373]" />
            <CircleX v-if="stage === 'error'" stroke-width="1.5" class="size-8 md:size-10 text-red-500" />
            <span class="ml-1">{{ stage === "success" ? "Готово!" : "Ошибка!" }}</span>
          </p>
          <p class="text-sm md:text-base leading-4 md:leading-normal text-[#ffffff66]">
            <span v-if="stage === 'success'">Мы успешно обработали вашу расшифровку встречи.</span>
            <span v-if="stage === 'error'">Нам не удалось обработать вашу расшифровку встречи.</span>
          </p>

          <!-- Резюме встречи -->
          <div
            v-if="stage === 'success'"
            class="flex flex-col bg-[#131313] border border-[#292929] rounded-[14px] md:rounded-[16.5px] px-4 md:px-4.75 pt-1.5 md:pt-2 pb-3 md:pb-3.5 mt-2"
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
            class="flex flex-col bg-[#131313] border border-[#292929] rounded-[14px] md:rounded-[16.5px] pt-1.5 md:pt-2 pb-3 md:pb-3.5 mt-2 overflow-hidden"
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
                class="grid grid-cols-20 min-w-120 text-sm md:text-base leading-4 md:leading-normal not-last:mb-2 md:not-last:mb-2.5 gap-2 sm:gap-3 xl:gap-4 hyphens-auto"
              >
                <span class="col-span-1">{{ index + 1 }}</span>
                <span class="col-start-2 col-span-10 text-justify">{{ task.description }}</span>
                <span class="col-start-12 col-span-4 flex justify-start">
                  <User class="size-4 md:size-5 text-[#13d373] mr-0.5 md:mr-1 shrink-0" />
                  <span v-if="task.assignee" class="md:-mt-0.5">{{ task.assignee }}</span>
                  <span v-else class="text-xl md:text-2xl -mt-2">—</span>
                </span>
                <span class="col-start-16 col-span-5 flex justify-start text-justify">
                  <CalendarDays class="size-4 md:size-5 text-[#13d373] mr-1 md:mr-1.5 shrink-0" />
                  <span v-if="task.deadline" class="-mt-px md:-mt-1">{{ task.deadline }}</span>
                  <span v-else class="text-xl md:text-2xl -mt-2">—</span>
                </span>
              </p>
            </div>
          </div>

          <!-- Кнопки -->
          <div class="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-10 mt-2">
            <button
              class="flex justify-center items-center select-none cursor-pointer text-sm px-3.5 md:px-4 py-2.25 md:py-2.75 border border-[#292929] rounded-full gap-1.5 md:gap-2 hover:border-[#13d373] focus-visible:border-[#13d373] transition-all duration-200"
              @click="edit"
            >
              <SquarePen class="size-4.5 md:size-5.5 text-[#13d373]" />
              <span>Изменить расшифровку</span>
            </button>
            <button
              class="flex justify-center items-center select-none cursor-pointer text-sm text-black font-bold px-4.5 md:px-5 py-2.5 md:py-3 rounded-full gap-1 md:gap-1.5 bg-[#13d373] hover:shadow-[0_0_6px_#13d373] focus-visible:shadow-[0_0_6px_#13d373] transition-all duration-200"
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
.result-enter-active,
.result-leave-active {
  transition: opacity 0.5s ease;
}

.result-enter-from,
.result-leave-to {
  opacity: 0;
}
</style>
