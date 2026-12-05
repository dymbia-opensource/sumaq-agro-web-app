import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { ClimateForecast } from '../../domain/model/entities/climate-forecast.entity';
import {
  ClimateForecastResource,
  ClimateForecastsResponse,
} from '../responses/climate-forecast.response';

/**
 * Maps climate forecast resources from the API to domain entities.
 */
export class ClimateForecastAssembler implements BaseAssembler<
  ClimateForecast,
  ClimateForecastResource,
  ClimateForecastsResponse
> {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource(resource: ClimateForecastResource): ClimateForecast {
    return new ClimateForecast({
      id: resource.id,
      region: resource.region,
      temperature: resource.temperatureCelsius,
      rainChance: resource.rainChance,
      forecastDate: resource.forecastDate,
      source: resource.source,
    });
  }
  /**
   * Converts a domain entity to a resource.
   * @param entity - The entity to convert.
   * @returns The converted resource.
   */
  toResourceFromEntity(entity: ClimateForecast): ClimateForecastResource {
    return {
      id: entity.id as number,
      region: entity.region,
      temperatureCelsius: entity.temperature,
      rainChance: entity.rainChance,
      forecastDate: entity.forecastDate,
      source: entity.source,
    };
  }
  /**
   * Converts a response envelope into a collection of domain entities.
   * @param response - Response payload returned by the API.
   * @returns Array of mapped domain entities.
   */
  toEntitiesFromResponse(response: ClimateForecastsResponse): ClimateForecast[] {
    return response.forecasts.map((r) => this.toEntityFromResource(r));
  }
}
