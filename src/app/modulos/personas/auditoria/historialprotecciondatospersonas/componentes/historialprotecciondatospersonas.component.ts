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
import { MultiSelect } from 'primeng/multiselect';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-historial-protecciondatospersonas',
    templateUrl: 'historialprotecciondatospersonas.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent, LovPersonasComponent, JasperModule]
})
export class HistorialProteccionDatosPersonasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('repAudit', { static: false })
    public jasper: JasperComponent;

    @ViewChild('multiselect', { static: false })
    public multiselect: MultiSelect;

    public fechafinMax;
    public numeroDias = 5;
    public numeroDiaMes = 30;

    public maxcampos = 0;
    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lcampos = [];

    public lcamposAux = [];

    public lcamposseleccionados = [];

    public mostrarSeleccionarTodos = false;

    public seleccionatodo

    public ltipo: SelectItem[] = [{ label: '...', value: null }];

    date = new Date();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'DATOSSENSIBLES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.fechafinMax = this.fechaactual;
        this.llenarCampos();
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
        this.validarfiltro();
        this.crearDtoConsulta();
        super.consultar();
    }

    validarfiltro() {

    }

    validarFechamaximo() {
        if (this.fechaToInteger(this.mcampos.finicio) === this.fechaToInteger(this.mcampos.ffin)) {
            this.maxcampos = this.lcampos.length;
            this.mostrarSeleccionarTodos = true;
            this.lcamposseleccionados = [];
        }

        this.retornarFiltroDias();

        let finicioSumadoalMes = this.fechaToInteger(this.agregarDias(this.mcampos.finicio, this.numeroDiaMes));
        let fechaActualInteger = this.fechaToInteger(this.fechaactual);
        if (finicioSumadoalMes < fechaActualInteger) {
            this.fechafinMax = this.integerToDate(finicioSumadoalMes);
            if (this.mcampos.ffin != undefined) {
                if (this.fechaToInteger(this.mcampos.ffin) > finicioSumadoalMes) {
                    this.mcampos.ffin = this.fechafinMax;
                }
            }
        } else {
            this.fechafinMax = this.integerToDate(fechaActualInteger);
        }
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
            this.retornarFiltroDias();
        }
    }

    private retornarFiltroDias(): void {
        if (this.fechaToInteger(this.mcampos.ffin) <= this.fechaToInteger(this.fechaactual)) {
            //validar si el rango de fechas de fin es menor al rango de fechas de inicio
            if (this.fechaToInteger(this.mcampos.ffin) > this.fechaToInteger(this.mcampos.finicio)) {
                const milisegundos = this.mcampos.ffin.getTime() - this.mcampos.finicio.getTime();
                const diasdiferencia = Math.floor(milisegundos / (1000 * 60 * 60 * 24));
                //validar si el rango de dias varia en 1 semana (entre 1 a 7 dias, si las fechas estan en el mismo dia, solo ese dia permite escoger todos los campos)
                if (diasdiferencia > 0 && diasdiferencia <= 7) {
                    //el rango hasta una semana
                    this.maxcampos = 5;
                    this.mostrarSeleccionarTodos = false;
                    this.lcamposseleccionados = [];
                } else {
                    //el rango es mayor a una semana
                    this.maxcampos = 1;
                    this.mostrarSeleccionarTodos = false;
                    this.lcamposseleccionados = [];
                }
            }
            if (this.mcampos.ffin === undefined) {
                this.mcampos.ffin = this.mcampos.finicio;
            } else if (this.fechaToInteger(this.mcampos.ffin) < this.fechaToInteger(this.mcampos.finicio) && this.fechaToInteger(this.mcampos.ffin) !== this.fechaToInteger(this.fechaactual)) {
                this.mcampos.ffin = this.mcampos.finicio;
                this.lcamposseleccionados = [];
                this.seleccionatodo = false;
                this.mostrarSeleccionarTodos = false;
            }
        }
    }

    public crearDtoConsulta(): Consulta {
        this.rqConsulta.CODIGOCONSULTA = 'ADITPERSDATOSSENSIBLES';
        this.rqConsulta.lcamposseleccionados = this.lcamposseleccionados;
        this.rqConsulta.finicio = this.fechaToInteger(this.mcampos.finicio);
        this.rqConsulta.ffin = this.fechaToInteger(this.mcampos.ffin);
        this.rqConsulta.csucursalreporte = this.mcampos.csucursal;
        this.rqConsulta.cagenciareporte = this.mcampos.cagencia;
        this.rqConsulta.cusuarioreporte = this.mcampos.cusuario;
        this.rqConsulta.cpersonareporte = this.mcampos.cpersona;
        this.rqConsulta.ctipo = this.mcampos.ctipo;

        this.rqConsulta.grabarlog = '0';

        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    descargarReporte(): void {
        this.crearDtoConsulta();

        this.jasper.nombreReporteJasper = '3/rep_proteccion_datos_sensibles.jasper';
        this.jasper.nombreArchivo = 'PROTECCION_DATOS_SENSIBLES_PERSONAS';
        this.jasper.parametros.npersona = this.appService.dtoServicios.mradicacion['np'];

        // Agregar parametros
        this.jasper.agregarparametrosgenerales();
        this.jasper.agregarParametrosCore();
        this.jasper.generaReporteCoreConsulta(this.rqConsulta);

    }

    grabar(): void {

    }


    llenarCampos() {
        this.lcampos = [];

        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'identificacion', ncampo: 'Identificación', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'tipoidentificacdetalle', ncampo: 'Tipo Identificación', netiqueta: 'nidentificacion' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'cactividad', ncampo: 'Actividad económica', netiqueta: 'nactividadpersona' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'celular', ncampo: 'Celular', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'nombre', ncampo: 'Nombres', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'email', ncampo: 'Email', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'direccion', ncampo: 'Dirección', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'genero', ncampo: 'Género', netiqueta: 'ngenero' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'fnacimiento', ncampo: 'Fecha de nacimiento', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'cnacionalidad', ncampo: 'Nacionalidad', netiqueta: 'nnacionalidad' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'estadocivilcdetalle', ncampo: 'Estado civil', netiqueta: 'nestadocivil' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'nivelestudioscdetalle', ncampo: 'Nivel de Educación', netiqueta: 'nnivelestudios' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'profesioncdetalle', ncampo: 'Profesión', netiqueta: 'nprofesion' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'fdefuncion', ncampo: 'Fecha de defunción', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'codigodactilar', ncampo: 'Código dactilar', netiqueta: '' });
        //campos agregados tarea 17385
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'ccanton', ncampo: 'Canton residencia', netiqueta: 'ncanton' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'condicionciudadano', ncampo: 'Condicion ciudadano', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'cciudad', ncampo: 'Ciudad residencia', netiqueta: 'nciudad' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'discapctipoccatalogo', ncampo: 'Discapacidad', netiqueta: 'ndiscapacidad' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'etniacdetalle', ncampo: 'Etnia', netiqueta: 'netnia' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'fexpedicionidentificacion', ncampo: 'Fecha de Expedicion', netiqueta: 'ndiscapacidad' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'geom', ncampo: 'Georeferencia', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'lugarnacimiento', ncampo: 'Lugar de Nacimiento', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'nivelestudioscdetalle', ncampo: 'Nivel de Estudio', netiqueta: 'nnivelestudios' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'nombre', ncampo: 'Nombres y Apellidos', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'numcasaedificio', ncampo: 'Numero de casa', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'cpaisnacimiento', ncampo: 'Pais nacimiento', netiqueta: 'npaisnacimiento' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'cpais', ncampo: 'Pais residencia', netiqueta: 'npais' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'cparroquia', ncampo: 'Parroquia residencia', netiqueta: 'nparroquia' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'profesioncdetalle', ncampo: 'Profesión', netiqueta: 'nprofesion' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'cpprovincia', ncampo: 'Provincia residencia', netiqueta: 'nprovincia' });
        this.lcampos.push({ tname: 'TPERREFERENCIACOMERCIAL', ccampo: 'nombre', ncampo: 'Referencia comerciales', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERREFERENCIAPERSONALES', ccampo: 'nombre', ncampo: 'Referencia personales', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'referencia', ncampo: 'Referencia residencia', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'creenciareligiosacdetalle', ncampo: 'Religión', netiqueta: 'nreligion' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'cpersonarepresentante', ncampo: 'Representante/Apoderado', netiqueta: 'nrepresentante' });
        this.lcampos.push({ tname: 'TPERNATURAL', ccampo: 'separacionbienes', ncampo: 'Separación de bienes', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADIRECCION', ccampo: 'telefonofijo', ncampo: 'Teléfono', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERPERSONADETALLE', ccampo: 'titulopersona', ncampo: 'Titulo', netiqueta: '' });
        this.lcampos.push({ tname: 'TPERINFORMACIONADICIONAL', ccampo: 'tipoviviendacdetalle', ncampo: 'Tipo de vivienda', netiqueta: 'ntipovivienda' });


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
            // this.validarFechamaximo();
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
            // this.validarFechamaximo();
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

        // this.validarFechamaximo();
    }

    selectAll: boolean = false;
    toggleSelectAll($event) {
        if ($event.checked) {
            this.selectAll = true;
            this.lcamposseleccionados = [...this.lcampos];
            this.seleccionatodo = true;
        } else {
            this.selectAll = false;
            this.lcamposseleccionados = [];
            this.seleccionatodo = false;
        }
    }

}
