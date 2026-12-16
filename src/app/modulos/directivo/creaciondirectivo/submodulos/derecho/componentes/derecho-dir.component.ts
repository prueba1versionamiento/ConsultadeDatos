import { Component, AfterViewInit, OnInit, ViewChild } from '@angular/core';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Router } from '@angular/router';
import { LovPaisesComponent } from '../../../../../generales/lov/paises/componentes/lov.paises.component';
import { LovCatalogosDetalleComponent } from '../../../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { FijoLovCatDetalleI } from '../../../../../generales/lov/catalogosdetalle/interfaces/lovcatalogo-detalle.interface';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-directivo-derecho',
    templateUrl: 'derechodir.html',
    standalone: true,
    imports: [
        SharedModule,
        LovCatalogosDetalleComponent,
        LovPaisesComponent
    ],
})
export class DerechoDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    tipoderechoccatalogo: number = 603;

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogos: LovCatalogosDetalleComponent;

    @ViewChild(LovPaisesComponent, { static: false })
    lovPaisesComponent: LovPaisesComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthDirectivoDerechos', 'DERECHO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {

    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.tipoderechoccatalogo = this.tipoderechoccatalogo;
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
            'ntipderecho',
            'i.pk.ccatalogo = t.tipoderechoccatalogo and i.pk.cdetalle = t.tipoderechocdetalle'
        );
        consulta.addSubquery('TgenPais',
            'nombre',
            'npais',
            'i.pk = t.cpais'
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
        this.lovCatalogos.consultar();
        this.lovCatalogos.showDialog();
    }

    fijarLovCatalogos(data: FijoLovCatDetalleI) {
        this.registro.tipoderechocdetalle = data.registro.pk.cdetalle;
        this.registro.mdatos.ntipderecho = data.registro.nombre;
    }

    mostrarLovPais() {
        this.lovPaisesComponent.consultar();
        this.lovPaisesComponent.showDialog();
    }

    fijarLovPais(data: any) {
        this.registro.cpais = data.registro.pk;
        this.registro.mdatos.npais = data.registro.nombre;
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
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DERECHO]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
}