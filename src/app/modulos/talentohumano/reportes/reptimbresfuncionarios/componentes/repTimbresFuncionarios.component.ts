import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: 'app-rep-timbres-funcionarios',
    templateUrl: 'repTimbresFuncionarios.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class RepTimbresFuncionariosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild('lunesviernes', { static: false })
    public lunesviernes: JasperComponent;

    @ViewChild('sabadodomingo', { static: false })
    public sabadodomingo: JasperComponent;

    public esroltahu = 0;
    public idtimbre = '';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'TIMBRELUNVIER', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mcampos.sucinicio = this.appService.dtoServicios.mradicacion['cs'];
        this.mcampos.ageinicio = this.appService.dtoServicios.mradicacion['cag'];
        this.consultarCatalogos();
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

    consultar() {

    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {

    }

    grabar(): void {
        // No tiene grabar.
    }

    public postCommit(resp: any) {
    }

    consultarCatalogos(): void {

    }

    public descargarReporteHoras(): void {
        this.lunesviernes.encerar();
        this.lunesviernes.nombreReporteJasper = '14/timbrelunvierfuncionario.jasper';
        this.lunesviernes.nombreArchivo = 'TIMBRE_EMPLEADOS_LUNES_A_VIERNES';

        //Agregar parametros
        this.lunesviernes.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
        this.lunesviernes.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
        this.jasper.parametros.esBI = false;
        this.lunesviernes.parametros.esBI = false;
        this.lunesviernes.parametros.esroltahu = this.esroltahu;


        if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
            this.lunesviernes.parametros.sucursalempleado = this.mcampos.sucinicio;
        } else {
            this.lunesviernes.parametros.sucursalempleado = 0;
        }
        if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
            this.lunesviernes.parametros.agencia = this.mcampos.ageinicio;
        } else {
            this.lunesviernes.parametros.agencia = 0;
        }
        if (this.mcampos.identificacion !== undefined && this.mcampos.identificacion !== null && !this.estaVacio(this.mcampos.identificacion)) {
            this.jasper.parametros.identificacionempleado = this.mcampos.identificacion;
        } else {
            this.jasper.parametros.identificacionempleado = '0';
        }
        if (this.mcampos.usuariozima !== undefined && this.mcampos.usuariozima !== null && !this.estaVacio(this.mcampos.usuariozima)) {
            this.lunesviernes.parametros.cusuarioempleado = this.mcampos.usuariozima;
        } else {
            this.lunesviernes.parametros.cusuarioempleado = '0';
        }

        this.lunesviernes.generaReporteCore();

    }


    descargarReporteHorasExtras(): void {
        this.sabadodomingo.encerar();
        this.sabadodomingo.nombreReporteJasper = '14/timbressabdomfuncionario.jasper';
        this.sabadodomingo.nombreArchivo = 'TIMBRE_EMPLEADOS_SABADO_DOMINGO';

        this.sabadodomingo.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
        this.sabadodomingo.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
        this.sabadodomingo.parametros.esBI = false;
        this.sabadodomingo.parametros.esroltahu = this.esroltahu;

        if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
            this.sabadodomingo.parametros.sucursalempleado = this.mcampos.sucinicio;
        } else {
            this.sabadodomingo.parametros.sucursalempleado = 0;
        }
        if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
            this.sabadodomingo.parametros.agencia = this.mcampos.ageinicio;
        } else {
            this.sabadodomingo.parametros.agencia = 0;
        }
        if (this.mcampos.identificacion !== undefined && this.mcampos.identificacion !== null && !this.estaVacio(this.mcampos.identificacion)) {
            this.sabadodomingo.parametros.identificacionempleado = this.mcampos.identificacion;
        } else {
            this.sabadodomingo.parametros.identificacionempleado = '0';
        }
        if (this.mcampos.usuariozima !== undefined && this.mcampos.usuariozima !== null && !this.estaVacio(this.mcampos.usuariozima)) {
            this.sabadodomingo.parametros.cusuarioempleado = this.mcampos.usuariozima;
        } else {
            this.sabadodomingo.parametros.cusuarioempleado = '0';
        }

        this.sabadodomingo.generaReporteCore();

    }
}
