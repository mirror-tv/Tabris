import styles from './_styles/image-block.module.scss'
import {
  ApiDataBlockType,
  type ApiDataBlockBase,
  type ImageDataFormatNew,
  type ImageDataFormatOld,
} from './type'
import ResponsiveImage from '~/components/shared/responsive-image'
import type { K6FlatHeroImage } from '~/types/common'
import { formateHeroImage } from '~/utils'

// 聯合類型
type ImageData = ImageDataFormatNew | ImageDataFormatOld

export interface ApiImageBlock extends ApiDataBlockBase {
  type: ApiDataBlockType.Image
  content: ImageData[]
  alignment: 'center'
}

const isFormatNew = (data: ImageData): data is ImageDataFormatNew => {
  return 'resized' in data
}

const isFormatOld = (data: ImageData): data is ImageDataFormatOld => {
  return 'desktop' in data
}

const normalizeImageData = (imageData: ImageData) => {
  if (isFormatNew(imageData)) {
    const file = imageData.file ?? imageData.imageFile
    const isGif =
      file?.url?.toLowerCase().endsWith('.gif') ??
      imageData.name?.toLowerCase().endsWith('.gif') ??
      false
    const { images, imagesWebP } = formateHeroImage({
      resized: imageData.resized,
      resizedWebp: isGif ? undefined : imageData.resizedWebp,
    })

    return {
      images,
      imagesWebP,
      alt: imageData.name || (imageData.desc ?? ''),
      description: imageData.desc ?? '',
      width: file?.width || undefined,
      height: file?.height || undefined,
      isFormat1: true,
    }
  }

  if (isFormatOld(imageData)) {
    const images: K6FlatHeroImage = {
      w480: imageData.tiny.url,
      w800: imageData.mobile.url,
      w1200: imageData.tablet.url,
      w1600: imageData.desktop.url,
      w2400: imageData.desktop.url,
      original: imageData.original.url,
    }

    return {
      images: formateHeroImage(images).images,
      imagesWebP: undefined,
      alt: imageData.title || imageData.name,
      description: imageData.title,
      width: imageData.original?.width || undefined,
      height: imageData.original?.height || undefined,
      isFormat1: false,
    }
  }

  return {
    images: { original: '' },
    imagesWebP: undefined,
    alt: 'Image',
    description: '',
    width: undefined,
    height: undefined,
    isFormat1: false,
  }
}

const ImageBlock = ({ data }: { data: ApiImageBlock }) => {
  const imageData = data.content[0]

  if (!imageData) {
    console.warn('ImageBlock: No image data found')
    return null
  }

  const normalizedData = normalizeImageData(imageData)
  const { width, height } = normalizedData
  const aspectRatioStyle =
    width && height ? { aspectRatio: `${width} / ${height}` } : undefined

  return (
    <caption>
      <div className={styles.imageCaption}>
        <ResponsiveImage
          images={normalizedData.images}
          imagesWebP={normalizedData.imagesWebP}
          alt={normalizedData.alt}
          // Article column: 24px side paddings on mobile, 600px above.
          sizes="(max-width: 767px) calc(100vw - 48px), 600px"
          className={styles.image}
          style={aspectRatioStyle}
        />
      </div>
      {normalizedData.description && (
        <figcaption className={styles.imageDescription}>
          {normalizedData.description}
        </figcaption>
      )}
    </caption>
  )
}

export default ImageBlock
