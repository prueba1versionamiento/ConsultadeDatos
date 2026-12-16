import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsCargaTransaccionComponent } from '@cima/modulos/documentos/util/docscargatransaccion/componentes/docsCargaTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsCargaTransaccionModule } from '@cima/modulos/documentos/util/docscargatransaccion/docsCargaTransaccion.module';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';

@Component({
    selector: 'app-docs-apertura-cuenta-digital',
    templateUrl: 'docsAperturaCuentaDigital.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, DocsCargaTransaccionModule]
})
export class DocsAperturaCuentaDigitalComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    @ViewChild(DocsCargaTransaccionComponent, { static: true })
    docsportransaccion: DocsCargaTransaccionComponent;

    coperacionDocs: number = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperPersonaDetalle', 'PERSONADETALLE', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = 5;
        this.componentedocs.ctransacciondocs = 1221;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {

    }

    grabar(): void {

    }

    public postCommit(resp: any) {

    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operaciones. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmoneda = reg.registro.cmoneda;
            this.mcampos.coperacionvista = reg.registro.coperacion;
            this.componentedocs.valoridrelacionado = reg.registro.coperacion;
            this.componentedocs.consultarDocumentos();
        }
    }

    inicializarRutasPrueba() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.registro.identificacion),
            cpersona: String(this.rqMantenimiento.cpersona)
        };
    }

}
