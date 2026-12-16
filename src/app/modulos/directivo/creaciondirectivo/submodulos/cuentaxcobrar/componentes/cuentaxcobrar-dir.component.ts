import { Component, AfterViewInit, OnInit, ViewChild } from '@angular/core';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Router } from '@angular/router';
import { LovCatalogosDetalleComponent } from '../../../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { FijoLovCatDetalleI, Mdatos } from '../../../../../generales/lov/catalogosdetalle/interfaces/lovcatalogo-detalle.interface';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-directivo-cuentaxcobrar',
    templateUrl: 'cuentaxcobrar.html',
    standalone: true,
    imports: [
        SharedModule,
        LovCatalogosDetalleComponent,
    ]
})
export class CuentaxCobrarDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    tipoidentccatalogo: number = 7;
    tipogarantiaccatalogo: number = 42;
    ftransacion: any = null;

    ccatalogoSelected: number = 0;

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogos: LovCatalogosDetalleComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthDirectivoCuentaxCobrar', 'CUENTAXCOBRAR', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {

    }

    crearNuevo() {
        super.crearNuevo();
        this.ftransacion = null;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.tipoidentccatalogo = this.tipoidentccatalogo;
        this.registro.tipogarantiaccatalogo = this.tipogarantiaccatalogo;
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
        this.ftransacion = this.integerToDate(registro.ftransaccion);
    }

    consultar(): void {
        this.crearDtoConsulta();
        super.consultar();
    }

    fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            'Y',
            't.pk.cpersona',
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.addSubquery('TgenCatalogoDetalle',
            'nombre',
            'ntipidentificacion',
            'i.pk.ccatalogo = t.tipoidentccatalogo and i.pk.cdetalle = t.tipoidentcdetalle'
        );
        consulta.addSubquery('TgenCatalogoDetalle',
            'nombre',
            'ntipgarantia',
            'i.pk.ccatalogo = t.tipogarantiaccatalogo and i.pk.cdetalle = t.tipogarantiacdetalle'
        );
        this.addConsulta(consulta);
        return consulta;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    mostrarLovCatalogo(ccatalogo: number) {
        super.limpiarMensajes();
        this.lovCatalogos.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogos.mfiltros.pk_ccatalogo = ccatalogo;
        this.ccatalogoSelected = ccatalogo;
        this.lovCatalogos.consultar();
        this.lovCatalogos.showDialog();
    }

    fijarLovCatalogos(data: FijoLovCatDetalleI) {
        switch (this.ccatalogoSelected) {
            case this.tipoidentccatalogo:
                this.registro.tipoidentcdetalle = data.registro.pk.cdetalle;
                this.registro.mdatos.ntipidentificacion = data.registro.nombre;
                this.lovCatalogos.mfiltros = {};
                break;

            case this.tipogarantiaccatalogo:
                this.registro.tipogarantiacdetalle = data.registro.pk.cdetalle;
                this.registro.mdatos.ntipgarantia = data.registro.nombre;
                this.lovCatalogos.mfiltros = {};
                break;
        }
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
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[CUENTA POR COBRAR]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    changeFtransaccion(fecha: Date) {
        this.registro.ftransaccion = this.fechaToInteger(fecha);
    }

}