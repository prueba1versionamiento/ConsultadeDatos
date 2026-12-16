import { OnInit, AfterViewInit, Component, ViewChild } from '@angular/core';

import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Router } from '@angular/router';
import { LovCatalogosDetalleComponent } from '../../../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { SelectItem } from 'primeng/api';
import { LovPaisesComponent } from '../../../../../generales/lov/paises/componentes/lov.paises.component';
import { FijoLovCatDetalleI } from '../../../../../generales/lov/catalogosdetalle/interfaces/lovcatalogo-detalle.interface';
import { FijoLovPaisI } from '../../../../../generales/lov/paises/interfaces/lovpais.interface';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-directivo-detfinaciero',
    templateUrl: 'dirdetfinanciero.html',
    standalone: true,
    imports: [SharedModule, LovCatalogosDetalleComponent, LovPaisesComponent],
})
export class DetFinancieroDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    entidadfinccatalogo: number = 13;
    tipocuentaccatalogo: number = 14;

    ccatalogoSelected: number = 0;

    public lmoneda: SelectItem[] = [{ label: '...', value: null }];

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogos: LovCatalogosDetalleComponent;

    @ViewChild(LovPaisesComponent, { static: false })
    lovPaisesComponent: LovPaisesComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthDirectivoDetFinanciero', 'DETALLEFINANCIERO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultarCatalogo();
    }

    ngAfterViewInit() {

    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.entidadfinccatalogo = this.entidadfinccatalogo;
        this.registro.tipocuentaccatalogo = this.tipocuentaccatalogo;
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

    consultarCatalogo() {
        this.encerarConsultaCatalogos();
        const conModMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', null, null);
        this.addConsultaCatalogos('MONEDA', conModMoneda, this.lmoneda, super.llenaListaCatalogo);

        this.ejecutarConsultaCatalogos();
    }

    fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenCatalogoDetalle',
            'nombre',
            'nentidadfinanciera',
            'i.pk.ccatalogo = t.entidadfinccatalogo and i.pk.cdetalle = t.entidadfincdetalle'
        );
        consulta.addSubquery('TgenCatalogoDetalle',
            'nombre',
            'ntipcuenta',
            'i.pk.ccatalogo = t.tipocuentaccatalogo and i.pk.cdetalle = t.tipocuentacdetalle'
        );
        consulta.addSubquery('TgenMoneda',
            'nombre',
            'nmoneda',
            'i.pk = t.cmoneda'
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
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DETALLE FINANCIERO]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**Muestra lov de catalogos activos */
    public mostrarLovCatalogo(ccatalogo: number): void {
        super.limpiarMensajes();
        this.lovCatalogos.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogos.mfiltros.pk_ccatalogo = ccatalogo;
        this.ccatalogoSelected = ccatalogo;
        this.lovCatalogos.consultar();
        this.lovCatalogos.showDialog();
    }

    fijarLovCatalogos(data: FijoLovCatDetalleI) {
        switch (this.ccatalogoSelected) {
            case this.entidadfinccatalogo:
                this.registro.entidadfincdetalle = data.registro.pk.cdetalle;
                this.registro.mdatos.nentidadfinanciera = data.registro.nombre;
                this.lovCatalogos.mfiltros = {};
                break;
            default:
                this.registro.tipocuentacdetalle = data.registro.pk.cdetalle;
                this.registro.mdatos.ntipcuenta = data.registro.nombre;
                break;
        }

    }

    mostrarLovPais() {
        this.lovPaisesComponent.consultar();
        this.lovPaisesComponent.showDialog();
    }

    fijarLovPais(data: FijoLovPaisI) {
        this.registro.cpais = data.registro.pk;
        this.registro.mdatos.npais = data.registro.nombre;
    }

    changeMoneda(data: any) {
        this.registro.mdatos.nmoneda = data.originalEvent.srcElement.innerText;
    }
}