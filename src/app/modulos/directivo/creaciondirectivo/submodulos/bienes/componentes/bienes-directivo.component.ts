import { OnInit, AfterViewInit, Component, ViewChild } from '@angular/core';

import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Router } from '@angular/router';
import { LovCatalogosDetalleComponent } from '../../../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { LovCiudadesComponent } from '../../../../../generales/lov/ciudades/componentes/lov.ciudades.component';
import { LovPaisesComponent } from '../../../../../generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '../../../../../generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '../../../../../generales/lov/cantones/componentes/lov.cantones.component';
import { FijoLovCatDetalleI } from '../../../../../generales/lov/catalogosdetalle/interfaces/lovcatalogo-detalle.interface';
import { SharedModule } from '@cima/util/shared/shared.module';

export interface FormOptionI {
    header: string;
    code: string;
}

@Component({
    selector: 'app-directivo-bienes',
    templateUrl: 'bienesdir.html',
    standalone: true,
    imports: [
        SharedModule,
        LovCatalogosDetalleComponent,
        LovPaisesComponent,
        LovProvinciasComponent,
        LovCantonesComponent,
        LovCiudadesComponent
    ],
})
export class BienesDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    formOptionSelected: any = {};
    formOptionInm: FormOptionI = {
        header: 'Bienes Inmueble',
        code: 'INM'
    };
    formOptionMue: FormOptionI = {
        header: 'Bienes Mueble',
        code: 'MUE'
    };
    tipobienccatalogo: number = 605;
    eshipotecadoSelected: any = null;

    lestado: any[] = [{ label: 'Si', value: 1 }, { label: 'No', value: 0 }];

    fadquisicion: any = null;
    finscripcion: any = null;

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogos: LovCatalogosDetalleComponent;

    @ViewChild(LovPaisesComponent, { static: false })
    private lovPaises: LovPaisesComponent;

    @ViewChild(LovProvinciasComponent, { static: false })
    private lovProvincias: LovProvinciasComponent;

    @ViewChild(LovCantonesComponent, { static: false })
    private lovCantones: LovCantonesComponent;

    @ViewChild(LovCiudadesComponent, { static: false })
    private lovCiudades: LovCiudadesComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthDirectivoBienes', 'BIENES', false);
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
        this.registro.tipobienccatalogo = this.tipobienccatalogo;
        this.registro.esinmueble = this.formOptionSelected.code == 'INM' ? 1 : 0;
        this.fadquisicion = null;
        this.finscripcion = null;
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
        if (registro.esinmueble) {
            this.formOptionSelected = this.formOptionInm;
        } else {
            this.formOptionSelected = this.formOptionMue;
        }
        this.fadquisicion = new Date();
        this.fadquisicion.setTime(registro.fadquisicion);
        this.finscripcion = this.integerToDate(registro.finscripcion);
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
            'ntipbien',
            'i.pk.ccatalogo = t.tipobienccatalogo and i.pk.cdetalle = t.tipobiencdetalle'
        );

        consulta.addSubquery('TgenPais', 'nombre', 'npaisbien', 'i.pk = t.cpaisbien');
        consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia',
            'i.pk.cpais = t.cpaisbien and i.pk.cpprovincia=t.cprovincia'
        );
        consulta.addSubquery('TgenCanton', 'nombre', 'ncanton',
            'i.pk.cpais = t.cpaisbien and i.pk.cpprovincia=t.cprovincia and i.pk.ccanton=t.ccanton'
        );
        consulta.addSubquery('TgenCiudad', 'nombre', 'nciudad',
            'i.pk.cpais = t.cpaisbien and i.pk.cpprovincia=t.cprovincia and i.pk.ccanton=t.ccanton and i.pk.cciudad=t.cciudad'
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
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[BIENES]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    mostrarLovCatalogo(ccatalogo: number) {
        super.limpiarMensajes();
        this.lovCatalogos.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogos.mfiltros.pk_ccatalogo = ccatalogo;
        this.lovCatalogos.consultar();
        this.lovCatalogos.showDialog();
    }

    fijarLovCatalogos(data: FijoLovCatDetalleI) {
        this.registro.tipobiencdetalle = data.registro.pk.cdetalle;
        this.registro.mdatos.ntipbien = data.registro.nombre;
    }


    /**Muestra lov de paises */
    mostrarLovPaises(): void {
        this.lovPaises.consultar();
        this.lovPaises.showDialog();
    }

    /**Retorno de lov de paises. */
    fijarLovPaisesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpaisbien = reg.registro.pk;
            this.registro.mdatos.npaisbien = reg.registro.nombre;

            this.registro.cprovincia = null;
            this.registro.mdatos.nprovincia = null;
            this.registro.ccanton = null;
            this.registro.mdatos.ncanton = null;
            this.registro.cciudad = null;
            this.registro.mdatos.nciudad = null;
            this.mostrarLovProvincias();
        }
    }

    mostrarLovProvincias(): void {
        if (this.estaVacio(this.registro.cpaisbien)) {
            this.mostrarMensajeError('PAÍS REQUERIDO');
            return;
        }
        this.lovProvincias.mfiltros.pk_cpais = this.registro.cpaisbien;
        this.lovProvincias.consultar();
        this.lovProvincias.showDialog();
    }

    /**Retorno de lov de provincias. */
    fijarLovProvinciasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cprovincia = reg.registro.pk.cpprovincia;
            this.registro.mdatos.nprovincia = reg.registro.nombre;

            this.registro.ccanton = null;
            this.registro.mdatos.ncanton = null;
            this.registro.cciudad = null;
            this.registro.mdatos.nciudad = null;
            this.mostrarLovCantones();
            //   this.generarcodigo();
        }
    }

    /**Muestra lov de cantones */
    mostrarLovCantones(): void {
        if (this.estaVacio(this.registro.cpaisbien)) {
            super.mostrarMensajeError('PAÍS REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.cprovincia)) {
            super.mostrarMensajeError('PROVINCIA REQUERIDO');
            return;
        }
        this.lovCantones.mfiltros.pk_cpais = this.registro.cpaisbien;
        this.lovCantones.mfiltros.pk_cpprovincia = this.registro.cprovincia;
        this.lovCantones.consultar();
        this.lovCantones.showDialog();
    }

    /**Retorno de lov de cantones. */
    fijarLovCantonesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.ccanton = reg.registro.pk.ccanton;
            this.registro.mdatos.ncanton = reg.registro.nombre;

            this.registro.cciudad = null;
            this.registro.mdatos.nciudad = null;
            this.mostrarLovCiudades();
            //   this.generarcodigo();
        }
    }

    /**Muestra lov de ciudades */
    mostrarLovCiudades(): void {
        if (this.estaVacio(this.registro.cpaisbien)) {
            super.mostrarMensajeError('PAÍS REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.cprovincia)) {
            super.mostrarMensajeError('PROVINCIA REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.ccanton)) {
            super.mostrarMensajeError('CANTÓN REQUERIDO');
            return;
        }
        this.lovCiudades.mfiltros.pk_cpais = this.registro.cpaisbien;
        this.lovCiudades.mfiltros.pk_cpprovincia = this.registro.cprovincia;
        this.lovCiudades.mfiltros.pk_ccanton = this.registro.ccanton;
        this.lovCiudades.consultar();
        this.lovCiudades.showDialog();
    }

    /**Retorno de lov de ciudades. */
    fijarLovCiudadesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cciudad = reg.registro.pk.cciudad;
            this.registro.mdatos.nciudad = reg.registro.nombre;
        }
    }
    /**
     * 1= inmueble: 2- mueble
     * @param codigo 
     */
    mostrarFormulario(codigo: number) {
        switch (codigo) {
            case 1:
                this.formOptionSelected = this.formOptionInm;
                break;

            case 2:
                this.formOptionSelected = this.formOptionMue;
                break;
        }
        this.crearNuevo();
    }

    lregistroInmueble() {
        return this.lregistros.filter(registro => registro.esinmueble);
    }
    lregistroMueble() {
        return this.lregistros.filter(registro => !registro.esinmueble);
    }

    changeFinscripcion(fecha: Date) {
        this.finscripcion = fecha;
        this.registro.finscripcion = this.fechaToInteger(fecha);

    }

    changeFadquisicion(fecha: Date) {
        this.registro.fadquisicion = fecha;
        this.fadquisicion = fecha;
    }

}