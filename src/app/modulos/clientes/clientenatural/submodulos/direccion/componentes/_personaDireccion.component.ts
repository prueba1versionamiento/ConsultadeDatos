import { LovMapaComponent } from '@cima/modulos/geografico/util/lov/mapa/componentes/lov.mapa.component';
import { LovCiudadesComponent } from '@cima/modulos/generales/lov/ciudades/componentes/lov.ciudades.component';
import { LovParroquiasComponent } from '@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovCantonesComponent } from '@cima/modulos/generales/lov/cantones/componentes/lov.cantones.component';
import { LovProvinciasComponent } from '@cima/modulos/generales/lov/provincias/componentes/lov.provincias.component';
import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { MessageService } from 'primeng/api';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { InputMaskModule } from 'primeng/inputmask';
import { PersonaDireccionGeoComponent } from './_personaDireccionGeo.component';

@Component({
    selector: 'app-persona-direccion',
    templateUrl: '_personaDireccion.html',
    providers: [MessageService],
    standalone: true,
    imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent, InputMaskModule, PersonaDireccionGeoComponent]
})
export class PersonaDireccionComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild(LovPaisesComponent, { static: false })
    private lovPaises: LovPaisesComponent;

    @ViewChild(LovProvinciasComponent, { static: false })
    private lovProvincias: LovProvinciasComponent;

    @ViewChild(LovCantonesComponent, { static: false })
    private lovCantones: LovCantonesComponent;

    @ViewChild(LovParroquiasComponent, { static: false })
    private lovParroquias: LovParroquiasComponent;

    @ViewChild(LovCiudadesComponent, { static: false })
    private lovCiudades: LovCiudadesComponent;

    @ViewChild(LovMapaComponent, { static: false })
    private lovMapa: LovMapaComponent;

    @Input()
    personadetalle: BaseComponent;

    public msgserror: Message[];

    public ltipodireccion: SelectItem[] = [{ label: '...', value: null }];

    public ltipoidentificasri: SelectItem[] = [{ label: '...', value: null }];

    public ltiporegimenfiscalexterior: SelectItem[] = [{ label: '...', value: null }];

    public mantenercampocritico = false;

    declare public lafirmacion: SelectItem[];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperPersonaDireccion', 'DIRECCION', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.llenarTipoDireccion();
        this.mantenercampocritico = true;

        this.lafirmacion = [];
        this.lafirmacion.push({ label: 'NO', value: false });
        this.lafirmacion.push({ label: 'SI', value: true });
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    agregarNuevaDireccion() {
        if (this.estaVacio(this.personadetalle.registro.identificacion)) {
            this.mostrarMensajeError('LLENE LOS DATOS DEL CLIENTE');
            return;
        }
        super.crearNuevo();
        this.registro.optlock = 0;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.tipodireccionccatalogo = 9;
        this.registro.tipodireccioncdetalle = "2";
        this.registro.tipoidentificatributariaccat = 9372;
        this.registro.tiporegimenextccat = 9417;
        this.registro.esdirecciontributaria = true;
        this.registro.cpais = 'EC';
        this.registro.mdatos.npais = 'ECUADOR';
        this.registro.mdatos.ntipodireccion = 'OFICINA';
        this.registro.celular = this.personadetalle.registro.celular;

        this.actualizarDireccionTributaria();
    }

    actualizar() {
        this.msgserror = [];
        var palabras = this.registro.direccion.trim().replace(/\s+/gi, ' ').split(' ').length;
        if (palabras < 2) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE AL MENOS DOS PALABRAS EN LA DIRECCIÓN' }];
            return;
        }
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

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.direccion', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais');
        consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia');
        consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton');
        consulta.addSubquery('TgenParroquia', 'nombre', 'nparroquia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cparroquia=t.cparroquia');
        consulta.addSubquery('TgenCiudad', 'nombre', 'nciudad', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cciudad=t.cciudad');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipodireccion', 'i.pk.ccatalogo = t.tipodireccionccatalogo and i.pk.cdetalle=t.tipodireccioncdetalle');


        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.estaVacio(this.personadetalle.registro.pk.cpersona)) {
            this.mostrarMensajeError('PROVEEDOR REQUERIDO');
            return false;
        }
        super.postQueryEntityBean(resp);

        if (this.lregistros.length > 0) {
            for (const iterator of this.lregistros) {
                this.actualizarDireccionTributariaRegistro(iterator);
            }
        }
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        let dirreccionvalida = false;
        for (const iterator of this.lregistros) {
            if (iterator.esdirecciontributaria === true) {
                dirreccionvalida = true;
                break;
            }
        }
        if (!dirreccionvalida) {
            this.mostrarMensajeError('DIRECCIÓN TRIBUTARIA REQUERIDA');
        }
        return dirreccionvalida;
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }


    /**Muestra lov de paises */
    mostrarLovPaises(): void {
        if (this.registro.tiporegimenextcdet == 'PAR') {
            this.lovPaises.mfiltrosigual.esparaisofiscal = true;
            this.lovPaises.consulto = false;
        } else {
            delete this.lovPaises.mfiltrosigual.esparaisofiscal;
        }

        if (!this.lovPaises.consulto) {
            if (this.registro.tiporegimenextcdet == 'PAR') {
                delete this.lovPaises.mfiltros.pk;
            } else {
                this.lovPaises.mfiltros.pk = 'EC';
            }
            this.lovPaises.consultar();
        }
        this.lovPaises.showDialog();
    }

    /**Retorno de lov de paises. */
    fijarLovPaisesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpais = reg.registro.pk;
            this.registro.mdatos.npais = reg.registro.nombre;

            this.registro.cpprovincia = null;
            this.registro.mdatos.nprovincia = null;
            this.registro.ccanton = null;
            this.registro.mdatos.ncanton = null;
            this.registro.cparroquia = null;
            this.registro.mdatos.nparroquia = null;
            this.registro.cciudad = null;
            this.registro.mdatos.nciudad = null;

            if (this.registro.esdirecciontributaria && this.registro.cpais == 'EC' && this.personadetalle.registro.tipoidentificacdetalle == 'R') {
                this.registro.tipoidentificatributariaccat = null;
                this.registro.tipoidentificatributariacdet = null;
                this.registro.identificaciontributaria = null;
            }

            if (this.registro.cpais == 'EC') {
                this.registro.tiporegimenextccat = null;
                this.registro.tiporegimenextcdet = null;
                this.registro.extconveniodobletributacion = false;
                this.registro.extsujetoaretencion = false;
            }

            this.mostrarLovProvincias();
        }
    }

    /**Muestra lov de provincias */
    mostrarLovProvincias(): void {
        this.msgserror = [];
        if (this.estaVacio(this.registro.cpais)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
            return;
        }

        if (this.lovProvincias) {
            this.lovProvincias.mfiltros.pk_cpais = this.registro.cpais;
            this.lovProvincias.consultar();
            this.lovProvincias.showDialog();
        }
    }

    /**Retorno de lov de provincias. */
    fijarLovProvinciasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpprovincia = reg.registro.pk.cpprovincia;
            this.registro.mdatos.nprovincia = reg.registro.nombre;

            this.registro.ccanton = null;
            this.registro.mdatos.ncanton = null;
            this.registro.cparroquia = null;
            this.registro.mdatos.nparroquia = null;
            this.registro.cciudad = null;
            this.registro.mdatos.nciudad = null;
            this.mostrarLovCantones();
            this.generarcodigo();
        }
    }

    /**Muestra lov de cantones */
    mostrarLovCantones(): void {
        this.msgserror = [];
        if (this.estaVacio(this.registro.cpais)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
            return;
        }
        if (this.estaVacio(this.registro.cpprovincia)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
            return;
        }
        this.lovCantones.mfiltros.pk_cpais = this.registro.cpais;
        this.lovCantones.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
        this.lovCantones.consultar();
        this.lovCantones.showDialog();
    }

    /**Retorno de lov de cantones. */
    fijarLovCantonesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.ccanton = reg.registro.pk.ccanton;
            this.registro.mdatos.ncanton = reg.registro.nombre;

            this.registro.cparroquia = null;
            this.registro.mdatos.nparroquia = null;
            this.registro.cciudad = null;
            this.registro.mdatos.nciudad = null;
            this.mostrarLovParroquias();
            this.generarcodigo();
        }
    }

    /**Muestra lov de parroquias */
    mostrarLovParroquias(): void {
        this.msgserror = [];
        if (this.estaVacio(this.registro.cpais)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
            return;
        }
        if (this.estaVacio(this.registro.cpprovincia)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
            return;
        }
        if (this.estaVacio(this.registro.ccanton)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'CANTÓN REQUERIDO' }];
            return;
        }
        this.lovParroquias.mfiltros.pk_cpais = this.registro.cpais;
        this.lovParroquias.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
        this.lovParroquias.mfiltros.pk_ccanton = this.registro.ccanton;
        this.lovParroquias.consultar();
        this.lovParroquias.showDialog();
    }

    /**Retorno de lov de parroquias. */
    fijarLovParroquiasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cparroquia = reg.registro.pk.cparroquia;
            this.registro.mdatos.nparroquia = reg.registro.nombre;
            this.mostrarLovCiudades();
            this.generarcodigo();
        }
    }

    /**Muestra lov de ciudades */
    mostrarLovCiudades(): void {
        this.msgserror = [];
        if (this.estaVacio(this.registro.cpais)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
            return;
        }
        if (this.estaVacio(this.registro.cpprovincia)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
            return;
        }
        if (this.estaVacio(this.registro.ccanton)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'CANTÓN REQUERIDO' }];
            return;
        }
        this.lovCiudades.mfiltros.pk_cpais = this.registro.cpais;
        this.lovCiudades.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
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

    mostrarLovMapa(): void {
        this.lovMapa.showDialog();
    }

    fijarLovMapa(data: any): void {
        if (data.registro !== undefined) {
            this.registro.geom = data.registro.geom_srid;
            if (!this.estaVacio(data.registro.direccion)) {
                this.registro.direccion = data.registro.direccion.display_name;

                if (!this.estaVacio(data.registro.direccion.address)) {
                    let codigopostal = data.registro.direccion.address.postcode;
                    codigopostal = codigopostal.split(' ').join('');
                    this.registro.codigopostal = codigopostal;
                }
            }
        }
    }

    llenarTipoDireccion() {
        this.ltipodireccion = [];
        this.ltipodireccion.push({ label: '...', value: null });
        this.ltipodireccion.push({ label: 'DOMICILIO', value: '1' });
        this.ltipodireccion.push({ label: 'OFICINA', value: '2' });
    }

    public actualizarDireccionTributaria() {
        if (this.registro.esdirecciontributaria) {
            this.registro.tipoidentificatributariaccat = 9372;
            // if (this.registro.esnuevo) {
            this.registro.identificaciontributaria = this.personadetalle.registro.identificacion;

            if (['R', 'C'].includes(this.personadetalle.registro.tipoidentificacdetalle)) {
                this.registro.tipoidentificatributariacdet = 'R';
                if (this.personadetalle.registro.tipoidentificacdetalle == 'C') {
                    this.registro.identificaciontributaria = this.personadetalle.registro.identificacion + '001';
                }
            }
            else if (this.personadetalle.registro.tipoidentificacdetalle == 'E') {
                this.registro.tipoidentificatributariacdet = 'PS';
            }
            // }
        } else {
            this.registro.tipoidentificatributariaccat = null;
            this.registro.tipoidentificatributariacdet = null;
            this.registro.identificaciontributaria = null;
        }

        if (this.registro.cpais == 'EC') {
            this.registro.tiporegimenextccat = null;
            this.registro.tiporegimenextcdet = null;
            this.registro.extconveniodobletributacion = false;
            this.registro.extsujetoaretencion = false;
        }
    }


    public actualizarDireccionTributariaRegistro(reg: any) {
        if (reg.esdirecciontributaria) {
            reg.tipoidentificatributariaccat = 9372;
            reg.identificaciontributaria = this.personadetalle.registro.identificacion;

            if (['R', 'C'].includes(this.personadetalle.registro.tipoidentificacdetalle)) {
                reg.tipoidentificatributariacdet = 'R';
                if (this.personadetalle.registro.tipoidentificacdetalle == 'C') {
                    reg.identificaciontributaria = this.personadetalle.registro.identificacion + '001';
                }
            }
            else if (this.personadetalle.registro.tipoidentificacdetalle == 'E') {
                reg.tipoidentificatributariacdet = 'PS';
            }
            // }
        } else {
            reg.tipoidentificatributariaccat = null;
            reg.tipoidentificatributariacdet = null;
            reg.identificaciontributaria = null;
        }

        if (reg.cpais == 'EC') {
            reg.tiporegimenextccat = null;
            reg.tiporegimenextcdet = null;
            reg.extconveniodobletributacion = false;
            reg.extsujetoaretencion = false;
        }
    }

    public generarcodigo() {
        const cprovincia = (this.estaVacio(this.registro.cpprovincia)) ? '' : this.registro.cpprovincia;
        const ccanton = (this.estaVacio(this.registro.ccanton)) ? '' : this.registro.ccanton;
        const cparroquia = (this.estaVacio(this.registro.cparroquia)) ? '' : this.registro.cparroquia;
        this.registro.codigopostal = cprovincia + ccanton + cparroquia;
    }

    cambiaTipoIdentificacion() {
        this.registrarEtiqueta(this.registro, this.ltipoidentificasri, 'tipoidentificatributariacdet', 'ntipoidentifica');
        if (this.estaVacio(this.registro.tipoidentificatributariacdet)) {
            this.registro.tipoidentificatributariaccat = null;
            this.registro.identificaciontributaria = null;
            return;
        }

        this.registro.tipoidentificatributariaccat = 9372;
        this.registro.identificaciontributaria = this.personadetalle.registro.identificacion;
        if (this.registro.tipoidentificatributariacdet == 'R') {
            if (this.personadetalle.registro.tipoidentificacdetalle == 'C') {
                this.registro.identificaciontributaria = this.personadetalle.registro.identificacion + '001';
            }
        }
    }

    cambiaTipoRegimenExterior() {
        if (this.registro.tiporegimenextcdet == 'PAR') {
            this.registro.cpais = null;
            this.registro.mdatos.npais = null;
            this.registro.cpprovincia = null;
            this.registro.mdatos.nprovincia = null;
        }
    }
}
