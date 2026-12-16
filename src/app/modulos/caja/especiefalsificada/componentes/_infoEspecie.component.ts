import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-info-especie',
    templateUrl: '_infoEspecie.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class InfoEspecieComponent extends BaseComponent implements OnInit {


    public mostrarDialogoBilletes = false;
    public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];
    public lbilletes: SelectItem[] = [{ label: '...', value: null }];
    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CREAESPECIEFALSIFICADA', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.llenarBilletes();
    }

    crearNuevo() {
        this.mcampos.serienumero = "";
        this.mcampos.cdenominacion = "";
        this.mostrarDialogoBilletes = true;
        this.mcampos.serieanio = "";
    }

    cargarBilleteDetalle() {
        this.mostrarDialogoBilletes = false;
        this.lregistros.push({
            serienumero: this.mcampos.serienumero,
            serieanio: this.mcampos.serieanio,
            denominacion: this.lbilletes.find((e) => e.value == this.mcampos.cdenominacion),
        })
    }

    private formatoFecha(date: Date): string {
        let month = this.digitos(date.getMonth() + 1);
        let day = this.digitos(date.getDate());
        let year = date.getFullYear();
        let hour = this.digitos(date.getHours());
        let minute = this.digitos(date.getMinutes());
        return `${year}-${month}-${day} ${hour}:${minute}`;
    }

    private digitos(num: number): string {
        return num < 10 ? `0${num}` : `${num}`;
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }
    // Fin CONSULTA *********************

    eliminar() {
        super.eliminar();
    }

    validaGrabar() {
        return true;
    }

    grabar(): void {

    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
    }

    llenarBilletes() {
        this.lbilletes = [];
        this.lregistros = [];
        this.lbilletes.push(
            { label: '...', value: null },
            { label: '1', value: '7' },
            { label: '2', value: '8' },
            { label: '5', value: '9' },
            { label: '10', value: '10' },
            { label: '20', value: '11' },
            { label: '50', value: '12' },
            { label: '100', value: '13' });
    }
}
