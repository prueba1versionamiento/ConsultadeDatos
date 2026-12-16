
import { ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
    selector: 'app-retencion-detalle',
    template: '',
    standalone: true
})
export class RetencionDetalleOrdenCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoordencompra: any;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqRetOrdenDetalle', 'TADQRETORDENDETALLE', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        if (!this.estaVacio(this.ingresoordencompra.retencion.registro.pk.cretencion)) {
            this.registro.pk.cretencion = this.ingresoordencompra.retencion.registro.pk.cretencion;
            this.registro.pk.cordencompra = this.ingresoordencompra.retencion.registro.pk.cordencompra;
            this.registro.pk.ccompania = this.ingresoordencompra.retencion.registro.pk.ccompania;
        }
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    eliminarImpuesto(reg: any) {
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cordencompra', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 100;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**
     * actualiza las retenciones calculadas
     */
    actualizarRetencionesDetalle(lretenciones) {
        // elimina todos los registros actuales
        for (const itemretencion of this.lregistros) {
            this.selectRegistro(itemretencion);
            this.eliminar()
        }

        // inserta los nuevos registros calculados
        for (const mretenciongrupo of lretenciones) {
            this.crearNuevo();
            this.registro.pk.cimpuesto = mretenciongrupo.cimpuesto;
            this.registro.pk.cdetalle = mretenciongrupo.cdetalle;
            this.registro.baseimponible = mretenciongrupo.baseimponible;
            this.registro.porcentaje = mretenciongrupo.porcentaje;
            this.registro.valorretenido = mretenciongrupo.valorretenido;

            this.registro.mdatos.ntipoimpuesto = mretenciongrupo.ntipoimpuesto;
            this.registro.mdatos.ntipoimpuestoretiene = mretenciongrupo.ntipoimpuestoretiene;
            this.registro.mdatos.clegal = mretenciongrupo.clegal;
            this.actualizar();
        }
    }
}
