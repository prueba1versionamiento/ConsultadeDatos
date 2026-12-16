import { Component, OnInit, ViewChild, Input } from "@angular/core";
import { NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { LovCantonesComponent } from "@cima/modulos/generales/lov/cantones/componentes/lov.cantones.component";
import { LovCiudadesComponent } from "@cima/modulos/generales/lov/ciudades/componentes/lov.ciudades.component";
import { LovPaisesComponent } from "@cima/modulos/generales/lov/paises/componentes/lov.paises.component";
import { LovParroquiasComponent } from "@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component";
import { LovProvinciasComponent } from "@cima/modulos/generales/lov/provincias/componentes/lov.provincias.component";
import { LovMapaComponent } from "@cima/modulos/geografico/util/lov/mapa/componentes/lov.mapa.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { FileUpload } from "primeng/fileupload";
import { DireccionType } from "../../interfaces/direccion-type";
import { Message } from "@cima/libreria/Message";
import { v4 as uuidv4 } from "uuid";
import { SharedModule } from "@cima/util/shared/shared.module";
import { FileUploadModule } from "primeng/fileupload";
@Component({
    selector: 'app-persona-temporal-direccion',
    templateUrl: 'direccionPersona.html',
    styles: [
        `
            #lbfotoarchivoname:hover {
                background-color: #D50202 !important;
            }
        `
    ],
    standalone: true,
    imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovParroquiasComponent, LovCiudadesComponent, LovMapaComponent, FileUploadModule, LovCantonesComponent]
})
export class PersonaTemporalDireccion extends BaseComponent implements OnInit {

    @ViewChild('formDialogoDir', { static: true }) form: NgForm;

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

    @ViewChild('fileuploadfoto', { static: false })
    private fileuploadfoto: FileUpload;

    @Input()
    public readonly: boolean = false;

    @Input()
    private tipodireccion?: string;

    public ltipodireccion: SelectItem[] = [{ label: '...', value: null }];
    public msgserror: Message[];
    public espaisexterior = false;
    public esregistrotributario = false;
    public archivofoto: string;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ToPersonaDireccionTmp', "DIRECCION", true);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
        this.llenarTipoDireccion();
        this.mcampos.latitud = '0.0';
        this.mcampos.longitud = '0.0';
    }

    limpiarDatos() {
        this.mcampos.latitud = '0.0';
        this.mcampos.longitud = '0.0';
        this.registro.cpprovincia = null;
        this.registro.ccanton = null;
        this.espaisexterior = false;
        this.eliminarFoto();
    }

    llenarTipoDireccion() {
        this.ltipodireccion = [];
        this.ltipodireccion.push({ label: '...', value: null });
        this.ltipodireccion.push({ label: 'DOMICILIO', value: '1' });
        this.ltipodireccion.push({ label: 'OFICINA', value: '2' });
    }

    mostrarLovPaises(): void {
        this.espaisexterior = false;
        this.lovPaises.mfiltros.pk = '';
        this.lovPaises.consultar();
        this.lovPaises.showDialog();
    }

    fijarLovPaisesSelec(reg: any): void {
        if (reg.registro !== undefined) {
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
                //this.actualizarDireccionTributaria();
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
                //this.actualizarDireccionTributaria();
            }
        }
    }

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

    fijarLovParroquiasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cparroquia = reg.registro.pk.cparroquia;
            this.registro.mdatos.nparroquia = reg.registro.nombre;
            this.mostrarLovCiudades();
            this.generarcodigo();
        }
    }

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

    fijarLovCiudadesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cciudad = reg.registro.pk.cciudad;
            this.registro.mdatos.nciudad = reg.registro.nombre;
        }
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

    public generarcodigo() {
        const cprovincia = (this.estaVacio(this.registro.cpprovincia)) ? '' : this.registro.cpprovincia;
        const ccanton = (this.estaVacio(this.registro.ccanton)) ? '' : this.registro.ccanton;
        const cparroquia = (this.estaVacio(this.registro.cparroquia)) ? '' : this.registro.cparroquia;
        this.registro.codigopostal = cprovincia + ccanton + cparroquia;
    }

    crearNuevo() {
        super.crearNuevo();
    }

    mostrarLovMapa(): void {
        this.lovMapa.showDialog();
    }

    fijarLovMapa(data: any): void {
        if (data.registro !== undefined) {
            this.registro.geom = data.registro.geom_srid;
            if (!this.estaVacio(data.registro.direccion)) {
                this.registro.direccion = data.registro.direccion.display_name;

                if (data.registro.coordinate && data.registro.coordinate?.length >= 2) {
                    const [latitud, longitud] = data.registro.coordinate;
                    this.mcampos.latitud = latitud;
                    this.mcampos.longitud = longitud;
                }
            }
            this.lovMapa.limpiarMensajes();
        }
    }

    onSelectArchivoFoto(event: any) {
        if (event?.files?.length > 0) {
            const file = event.files[0];
            this.nombreArchivoGeneral = file.name;
            this.registro.nombrearchivofoto = file.name;
            this.registro.extensionarchivofoto = file.name?.substr(file.name?.lastIndexOf('.') + 1);

            const reader = new FileReader();
            reader.addEventListener('loadend', this.actualizarArchivoFoto.bind(this));
            reader.readAsDataURL(file);
        }
    }

    obtenerArchivoFoto(): string | null {
        if (this.registro.nombrearchivofoto && this.registro.extensionarchivofoto) {
            return this.archivofoto;
        }
        return null;
    }

    eliminarFoto() {
        this.registro.nombrearchivofoto = null;
        this.registro.extensionarchivofoto = null;
        this.archivofoto = null;
    }

    actualizarArchivoFoto(event: any) {
        this.archivofoto = event.srcElement?.result?.split('base64,')[1];
        this.fileuploadfoto.clear();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    public crearDtoMantenimiento() {
        this.lregistros = [];
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.tipodireccionccatalogo = 9;
        this.registro.tipodireccioncdetalle = DireccionType[this.tipodireccion] ?? '1';
        const mantenimiento = super.getMantenimiento(2);
        return mantenimiento;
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

    public fijarFiltrosConsulta(): void {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltros.tipodireccionccatalogo = 9;
        this.mfiltros.tipodireccioncdetalle = DireccionType[this.tipodireccion] ?? '1';
    }

    postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.espaisexterior = this.registro.cpais !== 'EC';
        this.obtenerCoordenadas();
    }

    obtenerCoordenadas() {
        if (this.registro.geom && this.registro.geom !== '') {
            const pattern = /-?([0-8]?[0-9]|90)(\.[0-9]{1,15})/g;
            const matches = (this.registro.geom as string).match(pattern);
            if (matches.length === 2) {
                const [latitud, longitud] = matches;
                this.mcampos.latitud = latitud;
                this.mcampos.longitud = longitud;
            }
        }
    }

    postCommit(resp: any, dtoext: any = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
}