import type { MediaDelivery, ProductDetail } from "@wocart/storefront";
import { imageSource, thumbnailImage } from "./images";

export interface VariantImageAsset {
  id: string;
  thumb: string;
  preview: string;
  alt: string;
}

export function buildVariantImageMap(
  product: Pick<ProductDetail, "name" | "images" | "variants">,
  media?: MediaDelivery,
): Record<string, VariantImageAsset> {
  const referenced = new Set<string>();
  for (const variant of product.variants) {
    if (variant.imageId) referenced.add(variant.imageId);
  }
  const map: Record<string, VariantImageAsset> = {};
  for (const image of product.images) {
    if (!referenced.has(image.id)) continue;
    map[image.id] = {
      id: image.id,
      thumb: media ? thumbnailImage(image.url, media) : image.url,
      preview: media ? imageSource(image.url, media, 720) : image.url,
      alt: image.altText ?? product.name,
    };
  }
  return map;
}

export function optionValueThumbnails(
  product: Pick<ProductDetail, "variantOptions" | "variants">,
  imageMap: Readonly<Record<string, VariantImageAsset>>,
): Map<string, Map<string, VariantImageAsset>> {
  const result = new Map<string, Map<string, VariantImageAsset>>();
  const options = product.variantOptions ?? [];
  if (options.length === 0 || Object.keys(imageMap).length === 0) return result;

  for (const option of options) {
    const byValue = new Map<string, VariantImageAsset>();
    const distinctIds = new Set<string>();
    for (const val of option.values) {
      const valueImageIds = new Set<string>();
      for (const variant of product.variants) {
        if (variant.variations[option.name] !== val.value) continue;
        if (variant.imageId && imageMap[variant.imageId]) valueImageIds.add(variant.imageId);
      }
      if (valueImageIds.size === 1) {
        const onlyId = [...valueImageIds][0]!;
        byValue.set(val.value, imageMap[onlyId]!);
        distinctIds.add(onlyId);
      }
    }
    if (options.length === 1) {
      if (byValue.size > 0) result.set(option.name, byValue);
    } else if (distinctIds.size >= 2) {
      result.set(option.name, byValue);
    }
  }
  return result;
}

export function variantLabel(variations: Record<string, string>): string {
  return Object.values(variations).join(" / ");
}
