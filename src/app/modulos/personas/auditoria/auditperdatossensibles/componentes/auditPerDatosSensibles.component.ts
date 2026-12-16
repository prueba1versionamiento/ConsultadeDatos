import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { NgxSpinnerService } from "ngx-spinner";
import { MultiSelect } from 'primeng/multiselect';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-auditper-datossensibles',
    templateUrl: 'auditPerDatosSensibles.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent, LovPersonasComponent, JasperModule]
})
export class AuditPerDatosSensiblesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('repAudit', { static: false })
    public jasper: JasperComponent;

    public fechafinMax;
    public numeroDias = 5;
    public numeroDiaMes = 30;
    public diaPorUsuario = 0;

    //campos de validacion para seleccion multiple
    @ViewChild('multiselect', { static: false })
    public multiselect: MultiSelect;
    public maxcampos = 0;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lcampos = [];

    public lcamposseleccionados = [];

    public ltipo: SelectItem[] = [{ label: '...', value: null }];

    public verificatran = false;
    public muestrausuario = true;
    public userrequired = false;
    public mostrarSeleccionarTodos = false;
    public seleccionatodo;

    selectedAll: boolean = false;

    constructor(router: Router, appService: AppService, private spinner: NgxSpinnerService) {
        super(router, appService, 'ABSTRACT', 'DATOSSENSIBLES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.fechafinMax = this.fechaactual;
        this.llenarCampos();

        if (this.tran === 36 || this.tran === 37) {
            this.verificatran = true;
            this.userrequired = true;
            if (this.tran === 37) {
                this.muestrausuario = false;
            }
        }
        this.maxcampos = this.lcampos.length;
        this.mostrarSeleccionarTodos = true;
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {

        this.rqConsulta.generarreporte = false;
        this.crearDtoConsulta();
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        if (this.seleccionatodo && (this.mcampos.csucursal === null || this.mcampos.csucursal === undefined) &&
            (this.mcampos.cagencia === null || this.mcampos.cagencia === undefined)) {
            this.mostrarMensajeError("DEBE SELECCIONAR UNA AGENCIA");
            return false;
        }
        return true;
    }
    validarFechamaximo() {
        if (this.mcampos.finicio == undefined || this.mcampos.finicio == "") {
            return;
        }
        if (this.seleccionatodo && this.mcampos.finicio) {
            this.mcampos.ffin = this.mcampos.finicio;
            return;
        }
        let finicioSumadodias = this.fechaToInteger(this.agregarDias(this.mcampos.finicio, this.numeroDias));
        let fechaActualInteger = this.fechaToInteger(this.fechaactual);
        if (finicioSumadodias < fechaActualInteger) {
            if ((this.mcampos.csucursal != undefined && this.mcampos.csucursal != "")
                || (this.mcampos.cagencia != undefined && this.mcampos.cagencia != "")
                || (this.mcampos.cusuario != undefined && this.mcampos.cusuario != "")
                || (this.mcampos.cpersona != undefined && this.mcampos.cpersona != "")
            ) {
                let finicioSumadoalMes = this.fechaToInteger(this.agregarDias(this.mcampos.finicio, this.numeroDiaMes));
                if (finicioSumadoalMes < fechaActualInteger) {
                    this.fechafinMax = this.integerToDate(finicioSumadoalMes);
                    if (this.mcampos.ffin != undefined) {
                        if (this.fechaToInteger(this.mcampos.ffin) > finicioSumadoalMes) {
                            this.mcampos.ffin = this.fechafinMax;
                        }
                    } else {
                        this.mcampos.ffin = this.fechafinMax;
                    }


                }
                else {
                    this.fechafinMax = this.integerToDate(this.fechaactual);
                    if (this.mcampos.ffin != undefined) {
                        if (this.fechaToInteger(this.mcampos.ffin) > finicioSumadoalMes) {
                            this.mcampos.ffin = this.fechafinMax;
                        }
                    } else {
                        this.mcampos.ffin = this.fechafinMax;
                    }
                }
            } else {
                this.fechafinMax = this.integerToDate(finicioSumadodias);

                this.mcampos.ffin = this.fechafinMax;

            }
        }
        else {

            this.mcampos.ffin = this.fechafinMax;

        }

        if (this.tran === 36 || this.tran === 37) {
            finicioSumadodias = this.fechaToInteger(this.agregarDias(this.mcampos.finicio, this.diaPorUsuario));
            this.fechafinMax = this.integerToDate(finicioSumadodias);
            this.mcampos.ffin = this.fechafinMax;

        } else {
            if (!this.seleccionatodo && (this.mcampos.csucursal != null || this.mcampos.csucursal != undefined) &&
                (this.mcampos.cagencia != null || this.mcampos.cagencia != undefined)) {
                let finicioSumadoalMes = this.fechaToInteger(this.agregarDias(this.mcampos.finicio, this.numeroDiaMes));
                this.fechafinMax = this.integerToDate(finicioSumadoalMes);
                this.mcampos.ffin = this.fechafinMax;
            }
        }
    }
    public crearDtoConsulta(): Consulta {
        this.rqConsulta.CODIGOCONSULTA = 'AUDITPERDATOSCRITICOS';
        this.rqConsulta.lcamposseleccionados = this.lcamposseleccionados;
        this.rqConsulta.finicio = this.fechaToInteger(this.mcampos.finicio);
        this.rqConsulta.ffin = this.fechaToInteger(this.mcampos.ffin);
        this.rqConsulta.csucursalreporte = this.mcampos.csucursal;
        this.rqConsulta.cagenciareporte = this.mcampos.cagencia;
        this.rqConsulta.cpersonareporte = this.mcampos.cpersona;
        this.rqConsulta.ctipo = this.mcampos.ctipo;
        if (this.tran !== 37) {
            this.rqConsulta.cusuarioreporte = this.mcampos.cusuario;
        } else {
            this.rqConsulta.cusuarioreporte = this.appService.dtoServicios.mradicacion.cusuario;
        }

        this.rqConsulta.grabarlog = '0';

        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    // validaFiltrosConsulta(): boolean {
    //     return super.validaFiltrosConsulta();
    // }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }



    descargarReporte(): void {
        this.crearDtoConsulta();

        this.jasper.nombreReporteJasper = '3/rep_datos_sensibles.jasper';
        this.jasper.nombreArchivo = 'DATOS_SENSIBLES_PERSONAS';
        this.jasper.parametros.npersona = this.appService.dtoServicios.mradicacion['np'];


        // Agregar parametros
        this.jasper.agregarparametrosgenerales();
        this.jasper.agregarParametrosCore();
        this.jasper.nombreArchivo += '_' + this.appService.dtoServicios.mradicacion.cusuario;
        this.jasper.nombreArchivo += '-' + this.integerToFormatoFechaISO(Number(this.appService.dtoServicios.mradicacion.fcontable));
        this.spinner.show();
        this.jasper.generaReporteCoreConsulta(this.rqConsulta);

    }

    grabar(): void {

    }


    llenarCampos() {
        this.lcampos = [];

        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'identificacion', ncampo: 'Identificación', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'tipoidentificacdetalle', ncampo: 'Tipo Identificación', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'cactividad', ncampo: 'Actividad', netiqueta: 'nactividadpersona' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'celular', ncampo: 'Celular', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'nombre', ncampo: 'Nombres', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'email', ncampo: 'Email', netiqueta: '' });
        //#region comienza campos nuevos TPERPERSONADETALLE
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'fcaducidadidentificacion', ncampo: 'Fecha Caducidad Cédula', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'segmentopersonacdetalle', ncampo: 'Segmento Persona', netiqueta: 'nsegmentopersona' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'funcionestatalcdetalle', ncampo: 'Funcion Estatal', netiqueta: 'nfuncionestatal' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'zonaresidenciacdetalle', ncampo: 'Zona residencia', netiqueta: 'nzonaresidencia' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'csectorinstitucional', ncampo: 'Sector Institucional', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'cpersonaejecutivo', ncampo: 'Persona Ejecutivo', netiqueta: 'nejecutivo' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'tipoactividad', ncampo: 'Tipo Actividad', netiqueta: 'ntipoactividad' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'tipodepersona', ncampo: 'Tipo Personna', netiqueta: 'ntipoactividad' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'titulopersona', ncampo: 'Titulo Persona', netiqueta: '' });
        //#endregion termina campos nuevos
        //this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'direccion', ncampo: 'Dirección', netiqueta: '' });
        //#region comienza campos nuevos TPERNATURAL
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'apellidopaterno', ncampo: 'Apellido Paterno', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'apellidomaterno', ncampo: 'Apellido Materno', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'primernombre', ncampo: 'Primer Nombre', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'segundonombre', ncampo: 'Segundo Nombre', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'separacionbienes', ncampo: 'Separacion de Bienes', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'fseparacionbienes', ncampo: 'Fecha Separacion Bienes', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'fnacimiento', ncampo: 'Fecha Nacimiento', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'fdefuncion', ncampo: 'Fecha Defuncion', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'codigodactilar', ncampo: 'Codigo Dactilar', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'cpaisnacimiento', ncampo: 'Pais Nacimiento', netiqueta: 'npaisnacimiento' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'observaciones', ncampo: 'Observaciones', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'compartecreenciacdetalle', ncampo: 'Comparte Creencia', netiqueta: 'ncompartecreencia' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'creenciareligiosacdetalle', ncampo: 'Creencia Religiosa', netiqueta: 'ncreenciareligiosa' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'etniacdetalle', ncampo: 'Etnia', netiqueta: 'netnia' });
        //#endregion termina campos nuevos 
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'genero', ncampo: 'Género', netiqueta: 'ngenero' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'fnacimiento', ncampo: 'Fecha de nacimiento', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'cnacionalidad', ncampo: 'Nacionalidad', netiqueta: 'nnacionalidad' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'estadocivilcdetalle', ncampo: 'Estado civil', netiqueta: 'nestadocivil' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'nivelestudioscdetalle', ncampo: 'Nivel de Educación', netiqueta: 'nnivelestudios' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'profesioncdetalle', ncampo: 'Profesión', netiqueta: 'nprofesion' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'fdefuncion', ncampo: 'Fecha de defunción', netiqueta: '' });
        //#region comienza campos nuevos TPERPERSONADIRECCION
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'direccion', ncampo: 'Dirección (domicilio/oficina)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'ccanton', ncampo: 'Canton residencia', netiqueta: 'ncanton' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'cciudad', ncampo: 'Ciudad residencia', netiqueta: 'nciudad' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'geom', ncampo: 'Georeferencia', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'numcasaedificio', ncampo: 'Numero de casa', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'cpais', ncampo: 'Pais residencia', netiqueta: 'npais' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'cparroquia', ncampo: 'Parroquia residencia', netiqueta: 'nparroquia' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'telefonofijo', ncampo: 'Teléfono', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'identificaciontributaria', ncampo: 'Identificacion Tributaria', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'fingresoresidencia', ncampo: 'Fecha Ingreso Residencia', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'tipodireccioncdetalle', ncampo: 'Tipo Direccion', netiqueta: 'ntipodireccion' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'referencia', ncampo: 'Referencia', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'codigopostal', ncampo: 'Codigo Postal', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'principal', ncampo: 'Direccion Principal', netiqueta: '' });
        //#endregion termina campos nuevos 
        //#region comienza campos nuevos TPERTRABAJO
        this.lcampos.push({ tname: 'TPERTRABAJO', ccampo: 'trabajocdetalle', ncampo: 'Tipo de trabajo', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERTRABAJO', ccampo: 'tipocontartocdetalle', ncampo: 'Tipo de contrato', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERTRABAJO', ccampo: 'nombreempleador', ncampo: 'Nombre Empleador', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERTRABAJO', ccampo: 'fingresotrabjo', ncampo: 'Fecha Ingreso Trabajo', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERTRABAJO', ccampo: 'referencia', ncampo: 'Referencia', netiqueta: '' });
        //#endregion termina campos nuevos 
        //#region comienza campos nuevos TPERINFORMACIONADICIONAL
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'tipoviviendacdetalle', ncampo: 'Tipo Vivienda', netiqueta: 'ntipovivienda' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'relaciondependenciacdetalle', ncampo: 'Relacion Dependencia', netiqueta: 'nrelaciondependencia' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'nombreempleador', ncampo: 'Empleador', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'origeningresoscdetalle', ncampo: 'Origen Ingresos', netiqueta: 'norigeningresos' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'referencia', ncampo: 'Referencia', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'tiempoviviendaactual', ncampo: 'Tiempo Vivienda Actual', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'cargasfamiliares', ncampo: 'Cargas Familiares', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'valorvivienda', ncampo: 'Valor Vivienda', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'patrimonio', ncampo: 'Patrimonio', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'totalactivos', ncampo: 'Total Activos', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'totalpasivos', ncampo: 'Total Pasivos', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'totalingresos', ncampo: 'Total Ingresos', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'totalegresos', ncampo: 'Total Egresos', netiqueta: '' });
        //#endregion termina campos nuevos 
        //#region comienza campos nuevos TPERBALANCE
        this.lcampos.push({ tname: 'TPERBALANCE', ccampo: 'activocdetalle', ncampo: 'Tipo Activo', netiqueta: 'nactivo' });
        this.lcampos.push({ tname: 'TPERBALANCE', ccampo: 'descripcion', ncampo: 'Descripcion (Activo)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERBALANCE', ccampo: 'pasivocdetalle', ncampo: 'Tipo Pasivo', netiqueta: 'npasivo' });
        this.lcampos.push({ tname: 'TPERBALANCE', ccampo: 'descripcion', ncampo: 'Descripcion (Pasivo)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERBALANCE', ccampo: 'ingresocdetalle', ncampo: 'Tipo Ingreso', netiqueta: 'ningreso' });
        this.lcampos.push({ tname: 'TPERBALANCE', ccampo: 'descripcion', ncampo: 'Descripcion (Ingreso)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERBALANCE', ccampo: 'egresocdetalle', ncampo: 'Tipo Egreso', netiqueta: 'negreso' });
        this.lcampos.push({ tname: 'TPERBALANCE', ccampo: 'descripcion', ncampo: 'Descripcion (Egreso)', netiqueta: '' });
        //#endregion termina campos nuevos
        //#region comienza campos nuevos TPERREFERENCIACOMERCIAL
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'esproveedor', ncampo: 'Proveedor', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'nombre', ncampo: 'Nombre (Ref. Comercial)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'telefonofijo', ncampo: 'Telefono Fijo (Ref. Comercial)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'celular', ncampo: 'Celular (Ref. Comercial)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'direccion', ncampo: 'Direccion (Ref. Comercial)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'estaconfirmado', ncampo: 'Confirmado (Ref. Comercial)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'descripcion', ncampo: 'Descripcion (Ref. Comercial)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'monto', ncampo: 'Monto', netiqueta: '' });
        //#endregion termina campos nuevos
        //#region comienza campos nuevos TPERREFERENCIAPERSONALES
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'ctipovinculacion', ncampo: 'Cod. Tipo Vinculacion', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'telefonofijo', ncampo: 'Telefono Fijo', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'celular', ncampo: 'Celular', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'nombre', ncampo: 'Nombre', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'direccion', ncampo: 'Direccion (Ref. Personal)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'descripcion', ncampo: 'Descripcion (Ref. Personal)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'estaconfirmado', ncampo: 'Confirmado (Ref. Personal)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'identificacion', ncampo: 'Identificacion (Ref. Personal)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'email', ncampo: 'Email (Ref. Personal)', netiqueta: '' });
        //#endregion termina campos nuevos
        //#region comienza campos nuevos TPERREFERENCIABANCARIA
        this.lcampos.push({ tname: 'TPERREFERENCIABANCARIA', ccampo: 'cbanco', ncampo: 'Cod. Banco', netiqueta: 'nbanco' });
        this.lcampos.push({ tname: 'TPERREFERENCIABANCARIA', ccampo: 'tipocuentacdetalle', ncampo: 'Tipo Cuenta', netiqueta: 'nntipocuenta' });
        this.lcampos.push({ tname: 'TPERREFERENCIABANCARIA', ccampo: 'numero', ncampo: 'Numero', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIABANCARIA', ccampo: 'descripcion', ncampo: 'Descripcion (Ref. Bancaria)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIABANCARIA', ccampo: 'estaconfirmado', ncampo: 'Confirmado (Ref. Bancaria)', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIABANCARIA', ccampo: 'identificacion', ncampo: 'Identificacion (Ref. Bancaria)', netiqueta: '' });
        //#endregion termina campos nuevos


        this.ltipo = [];
        this.ltipo.push({ label: 'Todos', value: null });
        this.ltipo.push({ label: 'Creado', value: 'C' });
        this.ltipo.push({ label: 'Modificados', value: 'M' });
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            this.validarFechamaximo();
        }
    }
    /*Mostrar lov de personas*/
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona1 = reg.registro.nombre;
            this.validarFechamaximo();
        }
    }


    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;

        if (this.componentehijo.tran === 36 || this.componentehijo.tran === 37) {
            componente.mcampos.csucursal = componente.appService.dtoServicios.mradicacion.csucursal;
            componente.fijarListaAgencias(componente.mcampos.csucursal);
        }
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.mcampos.cagencia = null;

        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        this.mcampos.cagencia = this.lagencias[0].value;

        this.validarFechamaximo();
    }

    public validaFechasIguales(): void {
        if (this.mcampos.finicio === undefined || this.mcampos.finicio === "" || this.mcampos.ffin === undefined || this.mcampos.ffin === "") {
            return;
        }
        if (this.fechaToInteger(this.mcampos.finicio) === this.fechaToInteger(this.mcampos.ffin)) {
            this.mostrarSeleccionarTodos = true;
            if (this.lcamposseleccionados.length === this.lcampos.length) {
                this.seleccionatodo = true;
            } else {
                this.seleccionatodo = false;
            }
        } else {
            this.seleccionatodo = false;
        }
    }

    toggleSelectAll($event) {
        if ($event.checked) {
            this.selectedAll = true;
            this.lcamposseleccionados = [...this.lcampos];
            this.mostrarSeleccionarTodos = true;
            this.seleccionatodo = true;
            this.mcampos.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.fijarListaAgencias(this.mcampos.csucursal);
            if (this.estaVacio(this.mcampos.finicio)) {
                this.mcampos.finicio = new Date();
            }
            this.mcampos.ffin = this.mcampos.finicio;
        } else {
            this.selectedAll = false;
            this.lcamposseleccionados = [];
            this.mcampos.csucursal = null;
            this.mcampos.cagencia = null;
            this.seleccionatodo = false;

        }
    }

    verificaSeleccion() {
        if (this.lcamposseleccionados.length !== this.lcampos.length) {
            this.seleccionatodo = false;
        }
        if (this.lcamposseleccionados.length === this.lcampos.length) {
            this.seleccionatodo = true;
        }
    }

}
