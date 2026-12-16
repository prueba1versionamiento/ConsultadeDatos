import { SelectItem } from 'primeng/api';

export class LSucursales {

    private lSucursalesOriginal: SelectItem[] = [];
    private lSucursales2Original: SelectItem[] = [];

    constructor(private lsucursales: SelectItem[], private lsucursales2: SelectItem[]) {
    }

    ordenar(): void {
        this.lsucursales.sort((obj1, obj2) => obj1.value - obj2.value);
    }

    llenarSucursales2(): void {
        this.lsucursales.forEach(a => {
            this.lsucursales2.push({ label: a.label, value: a.value });
            this.lSucursalesOriginal.push({ label: a.label, value: a.value })
            this.lSucursales2Original.push({ label: a.label, value: a.value })
        });
    }

    hasta(sucinicio: any): void {
        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) >= Number(sucinicio)) { // this.mcampos.sucinicio
                this.lsucursales2.push({ label: a.label, value: a.value });
            }
        });
    }

    cambiarTodas(sucinicio: any, sucfin: any): void {

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) == Number(sucinicio)) { // this.mcampos.sucinicio
                this.lsucursales[i].label = 'TODAS';
                return;
            }
        });

            this.lSucursales2Original.forEach(a => {
                if (Number(a.value) == Number(sucfin)) {
                    this.lsucursales2.push({ label: 'TODAS', value: a.value });
                }
                else {
                    this.lsucursales2.push({ label: a.label, value: a.value });
                }
            }
            );

        /*                   this.lSucursales2Original.forEach((a, j) => {
                            console.log('b');
                            if (Number(a.value) == Number(sucfin)) { // this.mcampos.sucfin
        
                                this.lsucursales2[j] = { label: 'TODAS', value: a.value };
        
                                return;
                            }
                        }); */

        //console.log(this.lsucursales2);
    }

    estadoTodas(sucinicio: any, sucfin: any): void {

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) == Number(sucinicio)) { // this.mcampos.sucinicio
                /*             console.log("i");
                            console.log(i); */
                if (this.lsucursales[i].label == 'TODAS') {
                    this.lsucursales[i].label = this.lSucursalesOriginal[i].label;
                }
                return;
            }
        });

        this.lsucursales2.forEach((a, j) => {
            if (Number(a.value) == Number(sucfin)) { // this.mcampos.sucfin
                if (this.lsucursales2[j].label == 'TODAS') {
                    this.lsucursales2[j].label = this.lSucursales2Original[j].label;
                }
                return;
            }
        });
    }
}