import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../conozcaempleado/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: 'app-variacion-patrimonial',
    templateUrl: 'variacionPatrimonial.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovPersonasComponent],
})
export class VariacionPatrimonialComponent extends BaseComponent implements OnInit {

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('funcvinculados', { static: false })
    public jasper: JasperComponent;

    anioactual = new Date().getFullYear();
    minYear: Date = new Date(this.anioactual - 100, 0, 1);
    maxYear: Date = new Date(this.anioactual, 11, 31);

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'VARIACIONPATRIMONIAL', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }


    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {


        }

    }

    // Fin CONSULTA *********************
    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }


    public descargarReporte(): void {
        if (this.mcampos.cconpersona) {
            let fechaHast = this.fechaToInteger(this.mcampos.fhasta)
            const anio = Math.floor(fechaHast / 10000);
            this.jasper.encerar();
            this.jasper.nombreReporteJasper = '14/variacionpatrimonial.jasper';
            this.jasper.nombreArchivo = 'REPORTE_VARIACION_PATRIMONIAL_' + this.mcampos.cconpersona;
            // Agregar parametros
            this.jasper.parametros.cconpersona = this.mcampos.cconpersona;
            this.jasper.parametros.aniohasta = anio;
            this.jasper.parametros.aniodesde = anio - 1;
            this.jasper.generaReporteCore();
        } else {
            this.mostrarMensajeError('SELECCIONE UN USUARIO')
        }

    }


    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        console.log(this.lovPersonas)
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }


    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cconpersona = reg.registro.cconpersona;
            this.consultar();
        }
    }

}
