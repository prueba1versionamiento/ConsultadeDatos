import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { MessageService } from 'primeng/api';
import { LovPaisesComponent } from '../../../../../generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '../../../../../generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '../../../../../generales/lov/cantones/componentes/lov.cantones.component';
import { LovParroquiasComponent } from '../../../../../generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovCiudadesComponent } from '../../../../../generales/lov/ciudades/componentes/lov.ciudades.component';
import { LovMapaComponent } from '../../../../../geografico/util/lov/mapa/componentes/lov.mapa.component';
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
    imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent, LovParroquiasComponent, LovCiudadesComponent, LovMapaComponent, InputMaskModule, PersonaDireccionGeoComponent]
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
    adicional: BaseComponent;

    @Input()
    personatrabajo: BaseComponent;

    @Input()
    detalle: BaseComponent;

    public msgserror: Message[];

    public ltipodireccion: SelectItem[] = [{ label: '...', value: null }];

    public mantenercampocritico = false;

    public espaisexterior = false;

    public esregistrotributario = false;
    public tipoPersona: string = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperPersonaDireccion', 'DIRECCION', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.llenarTipoDireccion();
        this.mantenercampocritico = true;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.tipodireccionccatalogo = 9;

        if (this.personatrabajo) {
            this.personatrabajo.crearNuevo();
            this.personatrabajo.registro.mdatos.idregpadre = this.registro.idreg
        }
    }

    actualizar() {
        this.msgserror = [];
        var trimDireccionPersona = this.registro.direccion.trim().replace(/\s+/gi, ' ');
        if (trimDireccionPersona.length <= 8) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'LONGITUD DE CAMPO DIRECCIÓN NO PERMITIDA' }];
            return;
        }
        var palabras = trimDireccionPersona.split(' ').length;
        if (palabras < 2) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE AL MENOS DOS PALABRAS EN LA DIRECCIÓN' }];
            return;
        }
        this.registro.direccion = trimDireccionPersona;

        if (!this.registro.esdirecciontributaria && this.registro.cpais != 'EC') {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'DIRECCIÓN TRIBUTARIA REQUERIDA' }];
            return;
        }
        if (this.estaVacio(this.registro.telefonofijo) && this.estaVacio(this.registro.celular)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE UN TELÉFONO FIJO O CELULAR' }];
            return;
        }
        if (!this.validarAnio(this.registro.mdatos.aniosresidencia)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE UN AÑO DE RESIDENCIA VÁLIDO' }];
            return;
        }
        if (!this.validarMes(this.registro.mdatos.mesresidencia)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE UN MES DE RESIDENCIA VÁLIDO' }];
            return;
        }
        super.actualizar();
        if (this.personatrabajo) {
            if (this.registro.tipodireccioncdetalle === '2') {
                this.personatrabajo.actualizar();
            } else {
                if (this.personatrabajo.registro.esnuevo) {
                    //si el registro es nuevo y es domicilio no se permite el ingreso de trabajo
                    this.personatrabajo.cancelar();
                } else {
                    //si el registro no es nuevo y si se cambio a domicilio se borra el trabajo
                    this.personatrabajo.eliminar();
                }
            }
        }
    }

    eliminar() {
        super.eliminar();
        if (this.personatrabajo) {
            this.personatrabajo.eliminar();
        }
    }

    cancelar() {
        super.cancelar();
        if (this.personatrabajo) {
            this.personatrabajo.cancelar();
        }
    }

    public selectRegistro(registro: any) {
        let secuenciadireccion: any;

        if (registro.pk && "secuencia" in (registro.pk)) {
            secuenciadireccion = registro.pk.secuencia
        }

        this.espaisexterior = false;
        if (registro.cpais != 'EC') {
            this.espaisexterior = true;
        }
        super.selectRegistro(registro);


        if (this.personatrabajo) {
            let registrotrabajo = this.personatrabajo.lregistros.find(src => src.mdatos.idregpadre === registro.idreg);
            if (registrotrabajo) {
                this.personatrabajo.selectRegistro(registrotrabajo);
            } else {
                this.personatrabajo.crearNuevo();
                this.personatrabajo.registro.mdatos.idregpadre = registro.idreg;
            }

            if (!this.estaVacio(secuenciadireccion)) {
                this.personatrabajo.registro.csecuenciadireccion = secuenciadireccion;
            }
        }
    }

    // Inicia CONSULTA *********************
    consultar() {
        //    this.crearDtoConsulta();
        //    super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.direccion', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais');
        consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia');
        consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton');
        consulta.addSubquery('TgenParroquia', 'nombre', 'nparroquia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cparroquia=t.cparroquia');
        consulta.addSubquery('TgenCiudad', 'nombre', 'nciudad', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cciudad=t.cciudad');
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
        super.postQueryEntityBean(resp);
        setTimeout(() => {
            this.calcularAniosResidencia(true);
        }, 100);
        resp.DIRECCION.forEach(element => {
            if (element.direccion !== null && element.direccion !== undefined)
                element.direccion = element.direccion.replace(/\\"/g, '"').replace(/\\'/g, "'");
            if (element.referencia !== null && element.referencia !== undefined)
                element.referencia = element.referencia.replace(/\\"/g, '"').replace(/\\'/g, "'");

            if (!this.estaVacio(resp.TRABAJO)) {
                let regbuscado = resp.TRABAJO.find(src => src.csecuenciadireccion === element.pk.secuencia);
                if (regbuscado) {
                    regbuscado.mdatos.idregpadre = element.idreg;
                }
            }
        });


    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }


    /**Muestra lov de paises */
    mostrarLovPaises(): void {
        this.espaisexterior = false;
        this.lovPaises.mfiltros.pk = '';
        this.lovPaises.consultar();
        this.lovPaises.showDialog();
    }

    /**Retorno de lov de paises. */
    fijarLovPaisesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.geom = null;
            this.registro.cpais = reg.registro.pk;
            this.registro.mdatos.npais = reg.registro.nombre;
            if (reg.registro.pk === 'EC') {
                this.espaisexterior = false;
                this.registro.cpprovincia = null;
                this.registro.mdatos.nprovincia = null;
                this.registro.ccanton = null;
                this.registro.mdatos.ncanton = null;
                this.registro.cparroquia = null;
                this.registro.mdatos.nparroquia = null;
                this.registro.cciudad = null;
                this.registro.mdatos.nciudad = null;
                this.mostrarLovProvincias();
                this.actualizarDireccionTributaria();
            } else {
                this.espaisexterior = true;
                this.registro.cpprovincia = "00";
                this.registro.mdatos.nprovincia = ""
                this.registro.ccanton = "00";
                this.registro.mdatos.ncanton = "";
                this.registro.cparroquia = null;
                this.registro.mdatos.nparroquia = null;
                this.registro.cciudad = null;
                this.registro.mdatos.nciudad = null;
                this.mostrarLovCiudades();
                this.actualizarDireccionTributaria();
            }
        }
    }

    /**Muestra lov de provincias */
    mostrarLovProvincias(): void {
        this.msgserror = [];
        if (this.estaVacio(this.registro.cpais)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
            return;
        }
        this.lovProvincias.mfiltros.pk_cpais = this.registro.cpais;
        this.lovProvincias.consultar();
        this.lovProvincias.showDialog();
    }

    /**Retorno de lov de provincias. */
    fijarLovProvinciasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.geom = null;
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
            this.registro.geom = null;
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
        this.lovParroquias.mfiltros.estado = 1;
        this.lovParroquias.consultar();
        this.lovParroquias.showDialog();
    }

    /**Retorno de lov de parroquias. */
    fijarLovParroquiasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.geom = null;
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
            this.registro.geom = null;
            this.registro.cciudad = reg.registro.pk.cciudad;
            this.registro.mdatos.nciudad = reg.registro.nombre;
        }
    }

    mostrarLovMapa(): void {
        const sinGeometria = this.estaVacio(this.registro.geom);

        const ubicacionCompleta =
            !this.estaVacio(this.registro.mdatos.npais) &&
            !this.estaVacio(this.registro.mdatos.nprovincia) &&
            !this.estaVacio(this.registro.mdatos.ncanton) &&
            !this.estaVacio(this.registro.mdatos.nparroquia) &&
            !this.estaVacio(this.registro.mdatos.nciudad);

        if (sinGeometria && ubicacionCompleta) {
            this.lovMapa.geolocalizarCiudadSeleccionada(
                this.registro.mdatos.npais,
                this.registro.mdatos.nprovincia,
                this.registro.mdatos.ncanton,
                this.registro.mdatos.nparroquia,
                this.registro.mdatos.nciudad
            );
        }

        this.lovMapa.crearDatoBusqueda(
            this.registro.mdatos.npais,
            this.registro.mdatos.nprovincia,
            this.registro.mdatos.ncanton,
            this.registro.mdatos.nparroquia,
            this.registro.mdatos.nciudad);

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


    validarDireccionesIndiciosFatcaCrs(indicioFatca: boolean, indicioCrs: boolean, tieneCodigoTributario: boolean): boolean {
        // Solo aplica cuando existe indicio FATCA o CRS
        // y adicionalmente existe Código Tributario.
        if ((indicioFatca || indicioCrs) && (!this.estaVacio(tieneCodigoTributario) && tieneCodigoTributario)) {

            // Deben existir al menos 3 direcciones.
            if (!this.lregistros || this.lregistros.length < 3) {
                this.mostrarMensajeError('DEBE REGISTRAR TRES DIRECCIONES.');
                return false;
            }

            // Debe existir al menos una dirección fuera de Ecuador.
            const direccionExtranjera = this.lregistros.find(
                direccion => direccion.cpais !== 'EC'
            );

            if (!direccionExtranjera) {
                this.mostrarMensajeError('DEBE REGISTRAR AL MENOS UNA DIRECCIÓN UBICADA FUERA DEL ECUADOR.');
                return false;
            }

            // Marcar automáticamente la dirección extranjera
            // como Dirección Tributaria.
            direccionExtranjera.esdirecciontributaria = true;
        }

        return true;
    }


    validarIndicioDireccionExtranjera(): boolean {
        const tieneDireccionExtranjera = this.lregistros?.some(
            direccion => direccion.cpais !== 'EC'
        );

        if (tieneDireccionExtranjera) {
            const indicio = this.detalle.registro.indiciocdetalle;
            return indicio === 'FATCA' || indicio === 'CRS';
        }

        return true;
    }


    validarDireccionPrincipal(): boolean {
        this.msgserror = [];
        let cantidad = 0;
        if (!this.existe(this.registro) && this.registro.principal) {
            cantidad++;
        }

        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const reg: any = this.lregistros[i];
                if (reg !== undefined && reg.principal) {
                    cantidad++;
                }
            }
        }
        if (cantidad === 0) {
            if (this.mostrarDialogoGenerico) {
                this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE UNA DIRECCIÓN PRINCIPAL' }];
            }
            else {
                this.mostrarMensajeError("INGRESE UNA DIRECCIÓN PRINCIPAL");
            }
            return false;
        }
        if (cantidad > 1) {
            if (this.mostrarDialogoGenerico) {
                this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'UNICAMENTE SE PERMITE UNA DIRECCIÓN PRINCIPAL' }];


            }
            else {
                this.mostrarMensajeError("UNICAMENTE SE PERMITE UNA DIRECCIÓN PRINCIPAL");
            }
            return false;
        }

        return true;

    }

    validarNegocioPrincipal(): boolean {
        this.msgserror = [];
        let cantidad = 0;
        if (!this.existe(this.registro) && this.registro.negocioprincipal) {
            cantidad++;
        }

        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const reg: any = this.lregistros[i];
                if (reg !== undefined && reg.negocioprincipal) {
                    cantidad++;
                }
            }
        }

        if (cantidad > 1) {
            if (this.mostrarDialogoGenerico) {
                this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'UNICAMENTE SE PERMITE UNA DIRECCIÓN DEL NEGOCIO PRINCIPAL.' }];
            }
            else {
                this.mostrarMensajeError("UNICAMENTE SE PERMITE UNA DIRECCIÓN DEL NEGOCIO PRINCIPAL.");
            }
            return false;
        }

        return true;

    }

    public actualizarDireccionTributaria() {
        //if (this.estaVacio(this.registro.esdirecciontributaria) || !this.registro.esdirecciontributaria || this.registro.cpais === 'EC') {
        if (this.registro.cpais != 'EC' || this.registro.tipodireccioncdetalle === '3') {
            this.esregistrotributario = true;
            this.registro.esdirecciontributaria = true;
            this.registro.codigopostal = '';
            this.registro.identificaciontributaria = '';
        } else {
            this.registro.esdirecciontributaria = '';
            this.registro.identificaciontributaria = '';
            this.registro.codigopostal = '';
        }
    }

    calcularAniosResidencia(espostquery: boolean) {
        if (!espostquery) {
            if (!this.estaVacio(this.registro) && this.registro.mdatos.aniosresidencia && this.registro.mdatos.mesresidencia) {
                let anio = this.castStringToNumber(this.registro.mdatos.aniosresidencia);
                let mes = this.castStringToNumber(this.registro.mdatos.mesresidencia);

                const fActual = new Date();
                const fPasada = new Date(fActual.getFullYear() - anio,
                    fActual.getMonth() - mes,
                    fActual.getDate());
                this.registro.fingresoresidencia = fPasada;
                if (!this.estaVacio(this.adicional)) {
                    this.adicional.registro.tiempoviviendaactual = parseInt(this.registro.mdatos.aniosresidencia);
                }
            }
        } else {
            for (const i in this.lregistros) {
                if (this.lregistros.hasOwnProperty(i)) {
                    const reg: any = this.lregistros[i];
                    reg.mdatos.aniosresidencia = '';
                    if (reg !== undefined && reg.fingresoresidencia != null) {
                        let faux = reg.fingresoresidencia;
                        if (typeof faux === 'string') {
                            faux = new Date(faux)
                        }
                        const fActual = new Date();
                        let mesesTotales = (fActual.getFullYear() - faux.getFullYear()) * 12;
                        mesesTotales += fActual.getMonth() - faux.getMonth();


                        if (fActual.getDate() < faux.getDate()) {
                            mesesTotales--;
                        }
                        const anio = Math.floor(mesesTotales / 12);
                        const meses = mesesTotales % 12;
                        reg.mdatos.mesresidencia = meses;
                        reg.mdatos.aniosresidencia = anio;

                        if (this.adicional) {
                            this.adicional.registro.tiempoviviendaactual = parseInt(anio.toString());
                        }
                    }
                }
            }
        }
    }
    /**
     * castStringToNumber
     */
    public castStringToNumber(numeroStr: string): number {
        const numeroAux = parseInt(numeroStr);
        let numero = isNaN(numeroAux) ? 0 : numeroAux;
        return numero;
    }
    public validarAnio(anioAux: string): boolean {
        let anio = this.castStringToNumber(anioAux);
        if (anio >= 0 && anio <= 99) {
            return true;
        }
        return false;
    }
    public validarMes(mesAux: string): boolean {
        let mes = this.castStringToNumber(mesAux);
        if (mes >= 0 && mes <= 11) {
            return true;
        }
        return false;
    }

    public generarcodigo() {
        const cprovincia = (this.estaVacio(this.registro.cpprovincia)) ? '' : this.registro.cpprovincia;
        const ccanton = (this.estaVacio(this.registro.ccanton)) ? '' : this.registro.ccanton;
        const cparroquia = (this.estaVacio(this.registro.cparroquia)) ? '' : this.registro.cparroquia;
        this.registro.codigopostal = cprovincia + ccanton + cparroquia;
    }

    capturaTipoDireccion() {
        const opcion = this.ltipodireccion.find(op => op.value === this.registro.tipodireccioncdetalle)
        if (opcion) {
            this.registro.mdatos.ntipodireccion = opcion.label;
        }
    }



    capturaTipoDeTrabajo() {
        if (this.personatrabajo.registro.tipotrabajocdetalle === '1') {
            this.personatrabajo.registro.tipoocupacioncdetalle = null;
            this.personatrabajo.registro.ocupaciondetalle = null;
            this.personatrabajo.registro.finicioactividad = null;
            this.personatrabajo.registro.nombreultimoempleador = null;
            this.personatrabajo.registro.ultimocargo = null;
            this.personatrabajo.registro.fjubilacion = null;
        }

        if (this.personatrabajo.registro.tipotrabajocdetalle === '2') {
            this.personatrabajo.registro.tipoocupacioncdetalle = null;
            this.personatrabajo.registro.ocupaciondetalle = null;
            this.personatrabajo.registro.tiposectorcdetalle = null;
            this.personatrabajo.registro.trabajocdetalle = null;
            this.personatrabajo.registro.tipocontartocdetalle = null;
            this.personatrabajo.registro.fingresotrabjo = null;
            this.personatrabajo.registro.nombreultimoempleador = null;
            this.personatrabajo.registro.ultimocargo = null;
            this.personatrabajo.registro.fjubilacion = null;
        }

        if (this.personatrabajo.registro.tipotrabajocdetalle === '3') {
            this.personatrabajo.registro.tipoocupacioncdetalle = null;
            this.personatrabajo.registro.ocupaciondetalle = null;
            this.personatrabajo.registro.tiposectorcdetalle = null;
            this.personatrabajo.registro.trabajocdetalle = null;
            this.personatrabajo.registro.tipocontartocdetalle = null;
            this.personatrabajo.registro.fingresotrabjo = null;
            this.personatrabajo.registro.nombreempleador = null;
            this.personatrabajo.registro.referencia = null;
            this.personatrabajo.registro.finicioactividad = null;
        }
    }

    capturaTipoOcupacion() {
        if (this.personatrabajo.registro.tipoocupacioncdetalle !== 'JU') {
            this.personatrabajo.registro.nombreultimoempleador = null;
            this.personatrabajo.registro.ultimocargo = null;
            this.personatrabajo.registro.fjubilacion = null;
        }
    }
}
