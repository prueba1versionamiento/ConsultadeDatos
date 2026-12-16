import { Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SelectItem } from 'primeng/api';
import { LovAgenciasComponent } from '../../../../generales/lov/oficinas/componentes/lov.agencias.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { HeadersI, TableRetiroSocioComponent } from '../components/tabla-registro/table-retiro-socio';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

export interface LovRegistro<T> {
    registro: T;
}

export interface RegistroUsuarioI {
    idreg: number;
    actualizar: boolean;
    mdatos: MdatosRegistroUsuarioI;
    esnuevo: boolean;
}

export interface MdatosRegistroUsuarioI {
    nsucursal: string;
    narea: string;
    carea: number;
    cusuario: string;
    password: string;
    estado: string;
    identificacion: string;
    cpersona: number;
    csucursal: number;
    npersona: string;
}

export interface RegistroAgenciaI {
    idreg: number;
    actualizar: boolean;
    mdatos: MdatosRegistroAgenciaI;
    esnuevo: boolean;
    pk: PkAgenciaI;
    tasasporagencia: null;
    codigopostal: string;
    zonageograficatarjeta: string;
    cprovinciatarjeta: string;
    geom: null;
    optlock: number;
    nombre: string;
    cpais: string;
    cpprovincia: string;
    ccanton: string;
    cciudad: string;
    cparroquia: string;
    cpersonajefe: null;
    direccion: string;
    telefono: string;
    principal: string;
    clegal: number;
    cuaf: string;
    cestablecimiento: string;
}

export interface MdatosRegistroAgenciaI {
    nsucursal: string;
}

export interface PkAgenciaI {
    cagencia: number;
    csucursal: number;
    ccompania: number;
}

@Component({
    selector: 'app-persona-reporte-retirosocio',
    templateUrl: 'reporte-retiro-socio.html',
    styles: [`.table-title {
        padding: 1em;
        text-align: center;
        margin: 0.5em;
        color: #FFF;
        font-size: 1.15rem;
        background: radial-gradient(circle at 18.7% 37.8%, #2479aa 0%, #4d4d8d 90%) !important;
    }`],
    standalone: true,
    imports: [SharedModule, TableRetiroSocioComponent, JasperModule, LovUsuariosComponent, LovAgenciasComponent, LovPersonasComponent],
})
export class ReporteRetiroSocioComponent extends BaseComponent implements OnInit {

    @ViewChild(LovUsuariosComponent, { static: true })
    public lovUsuarios: LovUsuariosComponent;

    @ViewChild(LovAgenciasComponent, { static: true })
    public lovAgencias: LovAgenciasComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild("reportegeneral", { static: false })
    jasper: JasperComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
    ltiporetiro: SelectItem[] = [{ label: '...', value: null }];
    lestadosolicitud: SelectItem[] = [{ label: '...', value: null }];
    lregistroPorTipo: any[] = [];
    lheadersTable: HeadersI[] = [];

    lheadersRetiroSocio: HeadersI[] = [
        { field: 'pk.csolicitud', header: '# Solicitud' },
        { field: 'cestatussolicitud', header: 'Estado' },
        { field: 'mdatos.nagenciasolicitud', header: 'Agencia Solicitud' },
        { field: 'mdatos.peridentificacion', header: 'Identificacion' },
        { field: 'mdatos.nombre', header: 'Nombres' },
        { field: 'mdatos.nagenciacuenta', header: 'Agencia Cuenta Apertura' },
        { field: 'cusuarioingreso', header: 'Usuario Solicitud' },
        { field: 'fsolicitud', header: 'Fecha de Solicitud' },
        { field: 'cusuarioaprobacion', header: 'Usuario de Aprobacion' },
        { field: 'faprobacion', header: 'Fecha de Aprobacion' },
        { field: 'mdatos.noperacion', header: '# Cuenta' },
        { field: 'mdatos.cestadocuenta', header: 'Estado de Cuenta' }
    ];
    totalregistro: number = 0;
    totalpagination: number = 0;
    totaldefectoreg: number = 15;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperSolicitudRetiro', 'SOLICITUDRETIRO', false, false);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.mcampos.ffin = this.fechaactual;
    }

    mostrarLovAgencias() {
        this.lovAgencias.showDialog();
    }

    fijarLovAgenciasSelected(reg: LovRegistro<RegistroAgenciaI>) {
        this.mcampos.cagencia = reg.registro.pk.cagencia;
        this.mcampos.csucursal = reg.registro.pk.csucursal;
        this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
    }

    mostrarLovUsuarios() {
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuarioSelected(reg: LovRegistro<RegistroUsuarioI>) {
        this.mcampos.nusuario = reg.registro.mdatos.npersona;
        this.mcampos.cusuarioingreso = reg.registro.mdatos.cusuario;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultactiporetiro = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9200 }, {});
        this.addConsultaCatalogos('TIPORETIRO', consultactiporetiro, this.ltiporetiro, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaestadosolicitud = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9428 }, {});
        this.addConsultaCatalogos('ESTADOSOLICITUDRETIRO', consultaestadosolicitud, this.lestadosolicitud, super.llenaListaCatalogo, 'pk.cdetalle');
        this.ejecutarConsultaCatalogos();
    }

    fijaTipoRetiro() {
        this.lheadersTable = this.lheadersRetiroSocio;

        if (this.mcampos.tretiro === '1') {
            this.lregistroPorTipo = this.lregistros;
            if (this.lregistros.length == 0) {
                this.lregistros = this.lregistroPorTipo;
            }
        } else {
            this.lregistros = [];
        }

        if (this.mcampos.tretiro === '2') {
            this.lregistroPorTipo = this.lregistros;
            if (this.lregistros.length == 0) {
                this.lregistros = this.lregistroPorTipo;
            }
        } else {
            this.lregistros = [];
        }

    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.paginacionConsulta();
    }

    paginacionConsulta() {
        const lsize: number = this.lregistros.length;
        if (lsize == 0) {
            this.totalregistro = lsize;
        } else if (lsize < this.totaldefectoreg) {
            let resultante: number = this.totaldefectoreg - lsize;
            this.totalregistro = this.totalpagination - resultante;
        } else {
            this.totalregistro = this.totalpagination;
        }
    }

    consultar() {
        this.encerarConsulta();
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        let consulta!: Consulta;
        consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csolicitud', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TvisOperacion', 'pk', 'noperacion', 't.cpersona = i.cpersona and i.pk = t.operacion');
        consulta.addSubquery('TvisOperacion', 'cestatus', 'cestadocuenta', 't.cpersona = i.cpersona and t.operacion = i.pk');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombre', 't.cpersona = i.pk.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'peridentificacion', 't.cpersona = i.pk.cpersona');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nagenciasolicitud', 't.csucursal = i.pk.csucursal');
        consulta.addSubqueryPorSentencia(
            `select s.nombre from TvisOperacion v inner join TgenSucursal s on s.pk.csucursal = v.csucursalapertura where v.cpersona=t.cpersona and v.pk = t.operacion`,
            'nagenciacuenta'
        );
        consulta.cantidad = this.totaldefectoreg;
        if (consulta.pagina == 0) {
            this.totalpagination = consulta.cantidad;
        }
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.ctiporetirocdetalle = this.mcampos.tretiro;
        const finicio = this.fechaToInteger(this.mcampos.finicio as Date);
        const ffin = this.fechaToInteger(this.mcampos.ffin as Date);
        this.mfiltrosesp.fsolicitud = `between ${finicio} and ${ffin}`;
        this.mfiltrosigual.cestatussolicitud = 'is not null';
        if (this.mcampos.cagencia) {
            this.mfiltros.cagencia = this.mcampos.cagencia;
        } else if (this.appService.crol != 64) {
            this.mfiltros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        }
        if (this.mcampos.csucursal) {
            this.mfiltros.csucursal = this.mcampos.csucursal;
        } else if (this.appService.crol != 64) {
            this.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        }
        if (this.mcampos.cusuarioingreso) {
            this.mfiltros.cusuarioingreso = this.mcampos.cusuarioingreso;
        }
        if (this.mcampos.cpersona) {
            this.mfiltros.cpersona = this.mcampos.cpersona;
        }
        if (this.mcampos.estsolicitud) {
            this.mfiltrosigual.cestatussolicitud = this.mcampos.estsolicitud;
        }
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    consultaRight() {
        const rqConsulta = this.getRequestConsulta('S');
        const rq: Consulta = rqConsulta[this.alias];
        if (rq.pagina !== 0) {
            this.totalpagination += this.totaldefectoreg;
        }
        this.ejecutarPersonalizado(rqConsulta);
    }

    consultaLeft() {
        const rqConsulta = this.getRequestConsulta('A');
        const rq: Consulta = rqConsulta[this.alias];
        if (rq.pagina > 0) {
            this.totalpagination -= this.totaldefectoreg;
        } else {
            this.totalpagination = this.totaldefectoreg;
        }
        this.ejecutarPersonalizado(rqConsulta);
    }

    ejecutarPersonalizado(rq: any) {
        this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, loading: true, baseurl: environment.ZIMA_CORE_API }).subscribe(resp => {
            this.enproceso = false;
            if (this.componentehijo.postQuery) {
                try {
                    this.componentehijo.postQuery(resp);
                }
                catch (e) {
                    console.log(e);
                }
            }
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { limpiamsg: this.limpiamsgprevios, muestraexito: false }); // solo presenta errores.
            this.respuestacore = resp;
            this.consulto = true;
        }, error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
            this.enproceso = false;
            this.consulto = false;
        });
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            super.consultar();
        }
    }

    generateJasperRetiroSocio() {
        this.jasper.nombreReporteJasper = '3/reporte-socio-cierrecuenta.jasper';
        this.jasper.nombreArchivo = 'SOLICITUDES_RETIRO_SOCIO';

        // Agregar parametros
        this.jasper.parametros.finiciosolicitud = this.fechaToInteger(this.mcampos.finicio);
        this.jasper.parametros.ffinsolicitud = this.fechaToInteger(this.mcampos.ffin);
        this.jasper.parametros.ctiporetirosolicitud = this.mcampos.tretiro;

        if (this.mcampos.csucursal) {
            this.jasper.parametros.csucursalsolicitud = this.mcampos.csucursal;
        } else if (this.appService.crol != 64) {
            this.jasper.parametros.csucursalsolicitud = this.appService.dtoServicios.mradicacion.csucursal;
        } else {
            this.jasper.parametros.csucursalsolicitud = 0;
        }
        if (this.mcampos.cusuarioingreso) {
            this.jasper.parametros.cusuarioingreso = this.mcampos.cusuarioingreso;
        } else {
            this.jasper.parametros.cusuarioingreso = '0';
        }
        if (this.mcampos.cpersona) {
            this.jasper.parametros.cpersonasoc = this.mcampos.cpersona;
        } else {
            this.jasper.parametros.cpersonasoc = 0;
        }
        if (this.mcampos.estsolicitud) {
            this.jasper.parametros.cstatussolicitud = this.mcampos.estsolicitud;
        } else {
            this.jasper.parametros.cstatussolicitud = '0';
        }
        this.jasper.generaReporteCore();
    }
}