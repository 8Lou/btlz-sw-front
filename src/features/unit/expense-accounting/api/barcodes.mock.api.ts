import { isSameDay, parse } from 'date-fns';
import { WbBarcodeCreateDTO, WbBarcodeResponse } from '../model/barcode.types';
import { IWbBarcodesApi } from './barcodes.interface';

export class WbBarcodesMockApi implements IWbBarcodesApi {
  private mockData: WbBarcodeResponse[] = [];

  constructor() {
    this.initializeMockData([]);
  }

  initializeMockData(nmIds: number[]) {
    const startDate = new Date('2026-01-01');

    this.mockData = [];

    nmIds.forEach((nmId) => {
      const barcodesPerNmId = 3;
      const datesPerNmId = 3 + Math.floor(Math.random() * 4);

      const datesData: WbBarcodeResponse['dates'] = [];

      const barcodes = Array.from({ length: barcodesPerNmId }, (_, barcodeIndex) => {
        return `200000000${nmId}${barcodeIndex.toString().padStart(3, '0')}`;
      });

      const barcodeDates = Array.from({ length: datesPerNmId }, (_, dateIndex) => {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + dateIndex);
        return date;
      });

      this.mockData.push({
        nmId,
        occupiedDates: datesData.map((d) => d.entryDate),
        dates: datesData.slice(0, 10),
      });

      for (let dateIndex = 0; dateIndex < datesPerNmId; dateIndex++) {
        const dateItems = barcodes.map<WbBarcodeResponse['dates'][number]['items'][number]>(
          (barcode) => {
            return {
              barcode: barcode,
              sebesRub: Math.floor(Math.random() * 5000) + 1000,
              markirovkaRub: Math.floor(Math.random() * 1000),
              additionalCosts: Math.random() > 0.7 ? Math.floor(Math.random() * 500) : null,
            };
          },
        );

        datesData.push({
          entryDate: barcodeDates[dateIndex].toISOString(),
          items: dateItems,
        });
      }
    });
  }

  async get(workspaceId: number, nmIds: number[]): Promise<WbBarcodeResponse[]> {
    await this.delay(1100);

    let filtered = [...this.mockData];
    filtered = filtered.filter((b) => nmIds.includes(b.nmId));

    if (!filtered.length) {
      this.initializeMockData(nmIds);
    }

    filtered = [...this.mockData];
    filtered = filtered.filter((b) => nmIds.includes(b.nmId));

    return filtered.length
      ? filtered
      : [
          {
            nmId: nmIds[0],
            occupiedDates: [],
            dates: [],
          },
        ];
  }

  async create(workspaceId: number, data: WbBarcodeCreateDTO): Promise<WbBarcodeResponse> {
    await this.delay(11000);

    let nmIdObject = this.mockData.find((v) => v.nmId === data.nmId);
    if (!nmIdObject) {
      nmIdObject = {
        dates: [],
        occupiedDates: [],
        nmId: data.nmId,
      };
      this.mockData.push(nmIdObject);
    }

    nmIdObject.dates.push({
      entryDate: data.entryDate,
      items: data.items,
    });
    nmIdObject.dates.sort(
      (a, b) => new Date(a.entryDate).getTime() - new Date(b.entryDate).getTime(),
    );
    return nmIdObject;
  }

  async delete(
    workspaceId: number,
    nmId: number,
    entryDate: string,
  ): Promise<{ success: boolean; message: string }> {
    await this.delay(1100);

    const nmIdObject = this.mockData.find((v) => v.nmId === nmId);
    if (!nmIdObject) {
      throw new Error(`nmId ${nmId} not found.`);
    }

    nmIdObject.dates = nmIdObject.dates.filter(
      (d) => !isSameDay(new Date(d.entryDate), parse(entryDate, 'yyyy-MM-dd', new Date())),
    );

    return {
      success: true,
      message: 'Запись успешно удалена',
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
