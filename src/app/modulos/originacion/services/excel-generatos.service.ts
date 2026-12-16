import { Injectable } from "@angular/core";
import * as xlsx from "xlsx";
import { ProcesoWorksheetData } from "../interfaces/seguimiento.interface";

@Injectable()
export class ExcelGeneratorService {
    private readonly EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';

    public generarExcelRuteo(procesos: ProcesoWorksheetData[]): Blob {
        const worksheet = xlsx.utils.json_to_sheet(procesos);
        const workbook = { Sheets: { data: worksheet }, SheetNames: ["data"] };
        const excelBuffer = xlsx.write(workbook, {
            bookType: 'xlsx',
            type: 'array'
        });

        return new Blob([excelBuffer], { type: this.EXCEL_TYPE });
    }
}