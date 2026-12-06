import {
    IDimensionConfig,
    IPointsMapping,
    ISizeConfig,
    IStoryPointConfig,
    IStoryPointConfigParsed
} from "../interfaces/i-story-point-config";

/**
 * Normalizes the wire-format story point config (JSON-encoded string fields)
 * into the parsed shape (array fields) exactly once, at the socket boundary.
 * Consumers downstream can rely on array types without defensive guards.
 */
export function parseStoryPointConfig(config: IStoryPointConfig): IStoryPointConfigParsed
{
    const fallback = {
        id:              config?.id,
        name:            config?.name,
        sizesConfig:     [] as Array<ISizeConfig>,
        dimensionsConfig: [] as Array<IDimensionConfig>,
        pointsMapping:   [] as Array<IPointsMapping>,
        createdAt:       config?.createdAt,
        createdBy:       config?.createdBy,
    };

    if (!config)
    {
        return fallback as IStoryPointConfigParsed;
    }

    try
    {
        const sizesConfig: Array<ISizeConfig> =
          typeof config.sizesConfig === 'string' ? JSON.parse(config.sizesConfig) : (config.sizesConfig as any) ?? [];

        const dimensionsConfig: Array<IDimensionConfig> =
          (typeof config.dimensionsConfig === 'string' ? JSON.parse(config.dimensionsConfig) : (config.dimensionsConfig as any) ?? [])
            .map((dimension: any) =>
            {
                if (typeof dimension.sizeValues === 'string')
                {
                    dimension.sizeValues = JSON.parse(dimension.sizeValues);
                }
                return dimension;
            });

        const pointsMapping: Array<IPointsMapping> =
          typeof config.pointsMapping === 'string' ? JSON.parse(config.pointsMapping) : (config.pointsMapping as any) ?? [];

        return {
            id:              config.id,
            name:            config.name,
            sizesConfig:     Array.isArray(sizesConfig) ? sizesConfig : [],
            dimensionsConfig: Array.isArray(dimensionsConfig) ? dimensionsConfig : [],
            pointsMapping:   Array.isArray(pointsMapping) ? pointsMapping : [],
            createdAt:       config.createdAt,
            createdBy:       config.createdBy,
        };
    }
    catch (e)
    {
        console.error('Error parsing storyPointConfig:', e);

        return fallback as IStoryPointConfigParsed;
    }
}
