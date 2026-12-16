import { OnInit, AfterViewInit, Component, ViewChild } from '@angular/core';

import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Router } from '@angular/router';
import { LovCatalogosDetalleComponent } from '../../../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { LovPaisesComponent } from '../../../../../generales/lov/paises/componentes/lov.paises.component';
import { FijoLovCatDetalleI } from '../../../../../generales/lov/catalogosdetalle/interfaces/lovcatalogo-detalle.interface';
import { SharedModule } from '@cima/util/shared/shared.module';

export interface FormOptionI {
    header: string;
    value: number
}

@Component({
    selector: 'app-directivo-inversion-fondo',
    templateUrl: 'dirinversionfondo.html',
    standalone: true,
    imports: [SharedModule, LovCatalogosDetalleComponent, LovPaisesComponent],
})
export class InversionFondoDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    institucionccatalogo: number = 13;
    tipoinversionccatalogo: number = 602;
    tipofondoccatalogo: number = 601;

    ccatalogoSelected: number = 0;

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogos: LovCatalogosDetalleComponent;

    @ViewChild(LovPaisesComponent, { static: false })
    lovPaisesComponent: LovPaisesComponent;

    formOptionSelected: FormOptionI = {
        header: '',
        value: 0
    };

    formOptionInv: FormOptionI = { header: 'Inversion', value: this.tipoinversionccatalogo };
    formOptionFon: FormOptionI = { header: 'Fondo Complementarios', value: this.tipofondoccatalogo };

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthDirectivoInversionFondo', 'INVERSIONFONDO', false);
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
        this.registro.institucionccatalogo = this.institucionccatalogo;
        if (this.formOptionSelected.value == this.tipoinversionccatalogo) {
            this.registro.tipoinversionccatalogo = this.tipoinversionccatalogo;
            this.registro.esinversion = true;
        } else {
            this.registro.tipofondoccatalogo = this.tipofondoccatalogo;
            this.registro.esinversion = false;
        }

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
        if (registro.esinversion) {
            this.formOptionSelected = this.formOptionInv;
        } else {
            this.formOptionSelected = this.formOptionFon;
        }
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenCatalogoDetalle',
            'nombre',
            'ninstitucion',
            'i.pk.ccatalogo = t.institucionccatalogo and i.pk.cdetalle = t.institucioncdetalle'
        );
        consulta.addSubquery('TgenCatalogoDetalle',
            'nombre',
            'ntipinversion',
            'i.pk.ccatalogo = t.tipoinversionccatalogo and i.pk.cdetalle = t.tipoinversioncdetalle'
        );
        consulta.addSubquery('TgenCatalogoDetalle',
            'nombre',
            'ntipfondo',
            'i.pk.ccatalogo = t.tipofondoccatalogo and i.pk.cdetalle = t.tipofondocdetalle'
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

    selectedFormulario(selectedForm: string) {
        switch (selectedForm) {
            case 'INV':
                this.formOptionSelected = this.formOptionInv;
                break;

            default:
                this.formOptionSelected = this.formOptionFon;
                break;
        }
        this.crearNuevo();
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
            case this.institucionccatalogo:
                this.registro.institucioncdetalle = data.registro.pk.cdetalle;
                this.registro.mdatos.ninstitucion = data.registro.nombre;
                this.lovCatalogos.mfiltros = {};
                break;
            case this.tipoinversionccatalogo:
                this.registro.tipoinversioncdetalle = data.registro.pk.cdetalle;
                this.registro.mdatos.ntipinversion = data.registro.nombre;
                this.lovCatalogos.mfiltros = {};
                break;

            case this.tipofondoccatalogo:
                this.registro.tipofondocdetalle = data.registro.pk.cdetalle;
                this.registro.mdatos.ntipfondo = data.registro.nombre;
                this.lovCatalogos.mfiltros = {};
                break;
        }
    }

    mostrarLovPais() {
        this.lovPaisesComponent.consultar();
        this.lovPaisesComponent.showDialog();
    }

    fijarLovPais(data: any) {
        this.registro.cpais = data.registro.pk;
        this.registro.mdatos.npais = data.registro.nombre;
    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[INVERSION Y FONDO]');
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

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
}