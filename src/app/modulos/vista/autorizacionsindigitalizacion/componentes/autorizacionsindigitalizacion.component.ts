import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-autorizacion-sindigitalizacion',
    templateUrl: 'autorizacionsindigitalizacion.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent]
})
export class AutorizacionSinDigitalizacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public lestadoAutorizacion: SelectItem[] = [{ label: '...', value: null }];
    public fvencimiento;
    comentario: boolean = true;
    fecha: boolean = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvisSolicitudSinDigitalizacion', 'TVISSOLICITUDSINDIGITALIZACION', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.fijarFcontable(this.appService.dtoServicios.mradicacion.fcontable);
    }

    ngAfterViewInit() {
        this.consultarCatalogo();
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
        if (!this.estaVacio(this.registro.cestadocdetalle) && this.registro.cestadocdetalle === 'APR') {
            this.registro.fvencimiento = this.fechaToInteger(this.mcampos.fvencimiento);
        }
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }


    selectRegistro(registro: any) {
        super.selectRegistro(registro);

    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona =t.pk.cpersona and i.pk.ccompania =t.pk.ccompania');
        consulta.cantidad = 10;
        this.addConsulta(consulta);
        return consulta;
    }


    private fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.mfiltros.cestadocdetalle = 'ING';
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }


    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        //this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }


    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            setTimeout(() => {
                this.consultar();
            }, 10);
        }
    }


    consultarCatalogo(): any {
        this.encerarConsultaCatalogos();

        const consultaCatalogo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9383, activo: true });
        consultaCatalogo.cantidad = 10;
        this.addConsultaCatalogos('ESTADOAUTORIZACION', consultaCatalogo, this.lestadoAutorizacion, super.llenaListaCatalogo, 'pk.cdetalle');
        this.ejecutarConsultaCatalogos();
    }

    public fijarFcontable(pfcontable: any) {
        this.fvencimiento = this.integerToDate(pfcontable);
    }

    evaluar(reg: any) {
        console.log('VERIFICAR', reg)
        switch (reg.value) {
            case 'NEG':
                this.comentario = false;
                this.fecha = true;
                break;
            case 'APR':
                this.comentario = false;
                this.fecha = false;
                break;
            default:
                this.comentario = true;
                this.fecha = true;
                break;
        }
    }

}
