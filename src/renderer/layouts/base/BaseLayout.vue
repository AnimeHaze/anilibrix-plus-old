<!--
  Thanks for https://codepen.io/valerio/pen/xmqOWZ
-->
<template>
  <v-layout
    ref="container"
    column
    fill-height
    id="container"
    class="base-layout"
    :class="{ showScroll, isOnBlack }"
  >
    <div v-if="decorationsEnabled" class="snow-background">
      <canvas ref="snow" />
    </div>

    <div v-if="decorationsEnabled" class="b-page_newyear" aria-hidden="true">
      <div class="b-page__content">
        <i
          class="b-head-decor"
          :style="{ '--head-decor': `url(${HeadDecor})` }"
        ></i>
      </div>
    </div>

    <div
      v-if="decorationsEnabled && !isRootRoute"
      class="xmas-version"
      aria-hidden="true"
    >
      <div class="xmas-tree">
        <img :src="YearTree" alt="" />

        <div class="xmas-toy xmas-toy-01"></div>
        <div class="xmas-toy xmas-toy-02"></div>
        <div class="xmas-toy xmas-toy-03"></div>
        <div class="xmas-toy xmas-toy-04"></div>
        <div class="xmas-toy xmas-toy-05"></div>
        <div class="xmas-toy xmas-toy-06"></div>
        <div class="xmas-toy xmas-toy-07"></div>
        <div class="xmas-toy xmas-toy-08"></div>
      </div>
    </div>

    <app-tool-bar />

    <v-btn
      width="30"
      height="30"
      v-show="fab"
      fab
      dark
      fixed
      bottom
      right
      color="grey darken-3"
      @click="toTop"
    >
      <v-icon>mdi-chevron-up</v-icon>
    </v-btn>

    <slot />
  </v-layout>
</template>

<script>
import AppToolBar from '@components/app/toolbar'
import YearTree from '@assets/images/year_tree.png'
import HeadDecor from '@assets/images/b-head-decor_newyear.png'

export default {
  name: 'Layout.Base',

  components: {
    AppToolBar
  },

  data () {
    return {
      currentDate: new Date(),
      decorationTimer: null,
      HeadDecor,
      YearTree,
      fab: false,
      snowflakes: [],
      snowAnimation: null,
      resizeSnow: null,
      snowEnabled: true
    }
  },

  computed: {
    isRootRoute () {
      return this.$route.path === '/'
    },

    decorationsEnabled () {
      const date = this.currentDate
      const month = date.getMonth() + 1
      const day = date.getDate()
      return (
        (month === 12 && day >= 15) ||
        (month === 1 && day <= 30)
      )
    },
    showScroll () {
      return this.$__get(this.$route, 'meta.layout.show_scroll') || false
    },

    isOnBlack () {
      return this.$__get(this.$route, 'meta.layout.is_on_black') || false
    }
  },

  mounted () {
    const container = this.getContainerElement()

    if (container) {
      container.addEventListener('scroll', this.onScroll, {
        passive: true
      })
    }

    if (this.decorationsEnabled) {
      this.initSnow()
    }

    this.decorationTimer = setInterval(() => {
      this.currentDate = new Date()
    }, 60000)
  },

  beforeDestroy () {
    const container = this.getContainerElement()

    if (container) {
      container.removeEventListener('scroll', this.onScroll)
    }

    if (this.decorationTimer !== null) {
      clearInterval(this.decorationTimer)
      this.decorationTimer = null
    }

    this.destroySnow()
  },

  watch: {
    decorationsEnabled (enabled) {
      if (enabled) {
        this.$nextTick(() => {
          this.initSnow()
        })
      } else {
        this.destroySnow()
      }
    }
  },

  methods: {
    getContainerElement () {
      const container = this.$refs.container
      return container && (container.$el || container)
    },

    onScroll (event) {
      const scrollTop = event.target.scrollTop
      this.fab = scrollTop > 20
    },

    toTop () {
      const container = this.getContainerElement()

      if (container) {
        container.scrollTo({
          top: 0,
          behavior: 'smooth'
        })
      }
    },

    initSnow () {
      const canvas = this.$refs.snow
      if (!canvas) return

      const context = canvas.getContext('2d')
      if (!context) return

      this.snowEnabled = true

      const createSnowflake = (randomY = false) => ({
        x: Math.random() * window.innerWidth,
        y: randomY ? Math.random() * window.innerHeight : -10,
        radius: Math.random() * 2 + 0.7,
        speed: Math.random() * 0.8 + 0.3,
        wind: Math.random() * 0.5 - 0.25,
        opacity: Math.random() * 0.45 + 0.2,
        phase: Math.random() * Math.PI * 2,
        sway: Math.random() * 0.4 + 0.1
      })

      const resize = () => {
        const width = window.innerWidth
        const height = window.innerHeight
        const dpr = Math.min(window.devicePixelRatio || 1, 2)

        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
        canvas.style.width = `${width}px`
        canvas.style.height = `${height}px`

        context.setTransform(dpr, 0, 0, dpr, 0, 0)

        const count = Math.min(
          180,
          Math.max(30, Math.floor(width * height / 12000))
        )

        while (this.snowflakes.length < count) {
          this.snowflakes.push(createSnowflake(true))
        }

        this.snowflakes.length = count

        this.snowflakes.forEach(flake => {
          flake.x = Math.random() * width
          flake.y = Math.random() * height
        })
      }

      const animate = () => {
        if (!this.snowEnabled) return

        const width = window.innerWidth
        const height = window.innerHeight

        context.clearRect(0, 0, width, height)

        this.snowflakes.forEach(flake => {
          flake.phase += 0.01
          flake.y += flake.speed
          flake.x += flake.wind + Math.sin(flake.phase) * flake.sway

          if (flake.y > height + 10) {
            Object.assign(flake, createSnowflake())
          }

          if (flake.x < -10) flake.x = width + 10
          if (flake.x > width + 10) flake.x = -10

          context.beginPath()
          context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
          context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`
          context.fill()
        })

        this.snowAnimation = requestAnimationFrame(animate)
      }

      this.resizeSnow = resize
      window.addEventListener('resize', resize)

      resize()
      this.snowAnimation = requestAnimationFrame(animate)
    },

    destroySnow () {
      this.snowEnabled = false

      if (this.snowAnimation !== null) {
        cancelAnimationFrame(this.snowAnimation)
        this.snowAnimation = null
      }

      if (this.resizeSnow) {
        window.removeEventListener('resize', this.resizeSnow)
        this.resizeSnow = null
      }

      this.snowflakes = []
    }
  }
}
</script>

<style lang="scss" scoped>
.base-layout {
  top: 40px;
  padding: 15px 5% 30px 5%;
  position: absolute;
  overflow-x: hidden;
  overflow-y: overlay;
  width: 100%;
  height: calc(100vh - 40px);

  isolation: isolate;
  z-index: 1;

  &::-webkit-scrollbar-thumb {
    background-color: transparent;
  }

  &::-webkit-scrollbar {
    background-color: transparent;
  }

  &.showScroll {
    &::-webkit-scrollbar-thumb {
      background-color: #353535;
    }

    &::-webkit-scrollbar {
      background-color: #1d1d1d;
    }
  }

  &.isOnBlack {
    background: black;
  }
}

.snow-background {
  position: fixed;
  inset: 0;
  z-index: -3;
  pointer-events: none;

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
}
</style>

<style lang="scss">
.xmas-version {
  position: fixed;
  right: 22px;
  bottom: 10px;
  z-index: -2;

  pointer-events: none;
}

.xmas-tree {
  position: relative;
  display: inline-block;

  img {
    display: block;
    height: 130px;
    width: auto;
  }
}

.base-layout::before {
  content: '';
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
  pointer-events: none;
  z-index: 0;
}
$toy-size: 10px;

.xmas-version {
  .xmas-toy {
    position: absolute;
    width: $toy-size;
    height: $toy-size;
    border-radius: 50%;
    background-color: red;
    animation: blink .35s infinite;
    &-02 { animation-duration: .4s }

    &-03,
    &-04,
    &-08 {
      background-color: orange;
      animation: toy-blink2 .65s infinite;
    }
    &-03 { animation-duration: .6s }
    &-08 { animation-duration: .7s }

    &-01,
    &-05,
    &-07 {
      background-color: blue;
      animation: toy-blink3 .85s infinite;
    }
    &-01 { animation-duration: .8s }
    &-07 { animation-duration: .9s }

    &-01 { top: 20%; left: 34%; }
    &-02 { top: 28%; left: 55%; }
    &-03 { top: 44%; left: 36%; }
    &-04 { top: 50%; left: 65%; }
    &-05 { top: 55%; left: 25%; }
    &-06 { top: 66%; left: 49%; }
    &-07 { top: 68%; left: 77%; }
    &-08 { top: 71%; left: 6%; }
  }
}

@keyframes blink {
  0%   { background-color: magenta; }
  50%  { background-color: violet; }
  100% { background-color: magenta; }
}

@keyframes toy-blink2 {
  0%   { background-color: gold; }
  50%  { background-color: orangered; }
  100% { background-color: gold; }
}

@keyframes toy-blink3 {
  0%   { background-color: yellow; }
  50%  { background-color: red; }
  100% { background-color: yellow; }
}

.b-page_newyear {
  position: fixed;
  top: 40px;
  left: 0;
  width: 100%;
  height: 115px;
  overflow: hidden;
  z-index: -2;
  pointer-events: none;
  opacity: 1;
  visibility: visible;
}

.b-page__content,
.b-head-decor {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 115px;
}

.b-head-decor {
  display: block;
  background-image: var(--head-decor);
  background-repeat: repeat-x;
  background-position: left top;
  background-size: auto 115px;
  filter: brightness(0.9);
}

.base-layout .v-toolbar,
.base-layout .v-app-bar {
  position: relative;
  z-index: 2;
}
</style>
