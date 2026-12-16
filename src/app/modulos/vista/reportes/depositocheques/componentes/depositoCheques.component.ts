import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
  selector: 'app-dep-cheq',
  templateUrl: 'depositoCheques.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent, DocsTransaccionModule]
})
export class DepositoChequesComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovusuarios: LovUsuariosComponent;

  @ViewChild('reptransacefe', { static: false })
  public jasper: JasperComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public permitirTodo = false;
  public permitirAgencia = false;
  public todasLasSucursales = true;
  public consumirS3 = false;
  public ocultarfinicio = false;
  public esDocumentoS3 = false;
  public idRelacion = "";
  public esCargaDeArchivo = false;
  public firmar: boolean = false;
  fechaMinima = new Date(1900, 0, 1);

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'DEPCHEQUE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    //this.mfiltros.finicio = this.appService.dtoServicios.mradicacion['fcontable'];
    this.mfiltros.ffin = this.appService.dtoServicios.mradicacion['fcontable'];

    this.consultarCatalogos();
    this.obtenerTransaccionActual();
  }

  ngAfterViewInit() {
  }


  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    this.ejecutarConsultaCatalogos();
    const mfiltroparametrosReporteTodo = {
      't.pk.codigo =': "'REPORTEPERMITIRTODO'"
    };
    const consultaParamReporteTodo = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteTodo);
    this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

    const mfiltroparametrosReporteAgencia = {
      't.pk.codigo =': "'REPORTEPERMITIRAGENCIA'"
    };
    const consultaParamReporteAgencia = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteAgencia);
    this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);
    super.consultar();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.consultar();
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null)
      this.mcampos.ageinicio = 1;
    else
      this.mcampos.ageinicio = null;
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
    this.consultarDocumentosS3(this.esNumero(this.mfiltros.ffin) ? this.mfiltros.ffin : this.fechaToInteger(this.mfiltros.ffin));
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod == 'OK') {

      if (typeof (resp.REPORTEPERMITIRAGENCIA) != "undefined") {
        let rolesAccionesAgencia = resp.REPORTEPERMITIRAGENCIA.texto != null ? resp.REPORTEPERMITIRAGENCIA.texto : "";
        let listaRolesPermitidosAgencia = rolesAccionesAgencia.split(",");
        listaRolesPermitidosAgencia.forEach(rol => {
          if (rol == this.appService.crol) {
            this.permitirAgencia = true;
          }
        });
        if (this.tran === 660 || this.tran === 905) {
          this.permitirAgencia = true;
        }
      }

      if (typeof (resp.REPORTEPERMITIRTODO) != "undefined") {
        let rolesAccionesTodo = resp.REPORTEPERMITIRTODO.texto != null ? resp.REPORTEPERMITIRTODO.texto : "";
        let listaRolesPermitidosTodo = rolesAccionesTodo.split(",");
        listaRolesPermitidosTodo.forEach(rol => {
          if (rol == this.appService.crol) {
            this.permitirTodo = true;
          }
        });
        if (this.tran === 660 || this.tran === 905) {
          this.permitirTodo = false;
        }
      }
    }
    this.consultarDocumentosS3(this.esNumero(this.mfiltros.ffin) ? this.mfiltros.ffin : this.fechaToInteger(this.mfiltros.ffin));
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK') {
      this.consultarDocumentosS3(this.esNumero(this.mfiltros.ffin) ? this.mfiltros.ffin : this.fechaToInteger(this.mfiltros.ffin));
    }
  }

  mostrarLovUsuarios(): void {
    if (!this.permitirTodo && this.permitirAgencia) {
      this.lovusuarios.mostrarSucursal = false;
      this.lovusuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.lovusuarios.consultar();
    }
    this.lovusuarios.showDialog();

  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
    this.consultarDocumentosS3(this.esNumero(this.mfiltros.ffin) ? this.mfiltros.ffin : this.fechaToInteger(this.mfiltros.ffin));
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '5/deposito_cheques.jasper';
    this.jasper.nombreArchivo = 'DEPOSITO-CHEQUES';

    // Agregar 
    if (this.tran === 905) {
      this.jasper.parametros.finicio = this.esNumero(this.mfiltros.ffin) ? this.mfiltros.ffin : this.fechaToInteger(this.mfiltros.ffin);
    }
    else {
      this.jasper.parametros.finicio = this.esNumero(this.mfiltros.finicio) ? this.mfiltros.finicio : this.fechaToInteger(this.mfiltros.finicio);
    }
    this.jasper.parametros.ffin = this.esNumero(this.mfiltros.ffin) ? this.mfiltros.ffin : this.fechaToInteger(this.mfiltros.ffin);
    this.jasper.parametros.nombrecajero = this.appService.dtoServicios.mradicacion['np'];
    this.jasper.parametros.nombrerol = this.appService.nrol;
    this.jasper.parametros.cpersonaoperativo = this.appService.dtoServicios.mradicacion['cp'] + '|long';

    if (this.tran === 905) {
      this.jasper.parametros.firmar = this.firmar;
    }

    if (!this.todasLasSucursales) {

      if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
        this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
        this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.jasper.parametros.csucursalope);

      } else {
        this.jasper.parametros.csucursalope = 0;
      }
      if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
        this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
      } else {
        this.jasper.parametros.cagenciaope = 0;
      }


      if (!this.permitirTodo || !this.permitirAgencia) {
        if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
          this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona + "|long";
        } else {
          this.jasper.parametros.cpersonausuario = 0 + '|long'
        }
      } else {
        this.jasper.parametros.cpersonausuario = (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) ? this.mfiltros.cpersona + '|long' : 0 + '|long';
      }
    } else if (this.permitirTodo) {

      if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
        this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona + "|long";
      } else {
        this.jasper.parametros.cpersonausuario = 0 + '|long';
      }
      if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
        this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
        this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.mcampos.sucinicio);
      } else {
        this.jasper.parametros.csucursalope = 0;
      }
      if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
        this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
      } else {
        this.jasper.parametros.cagenciaope = 0;
      }
    } else if (this.permitirAgencia) {
      this.jasper.parametros.cpersonausuario = (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) ? this.mfiltros.cpersona + '|long' : 0 + '|long';
      this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
      this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
      this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;

    } else {
      this.jasper.parametros.cpersonausuario = this.appService.dtoServicios.mradicacion['cp'] + '|long';
      this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
      this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
      this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
    }

    // this.jasper.generaReporteCore();
    this.jasper.generaReporteCoreObservable().subscribe({
      next: (data) => {
        if (this.consumirS3 && this.jasper.formatoexportar === "pdf") {
          this.subirDocumentoS3();
        }
      },
      error: (error) => {
      },
      complete: () => {
      }
    });
  }

  private subirDocumentoS3(): void {
    this.esCargaDeArchivo = true;
    const fechaSeleccionadaInteger = this.esNumero(this.mfiltros.ffin) ? this.mfiltros.ffin : this.fechaToInteger(this.mfiltros.ffin);
    this.generarIdRelacion(fechaSeleccionadaInteger);
    // const idRelacion = this.appService.dtoServicios.mradicacion.cusuario + "-" + fechaSeleccionadaInteger;
    this.componentedocs.valoridrelacionado = this.idRelacion;
    this.rqMantenimiento.mdatos.bytesPdf = this.jasper.bytesPdf;
    this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
    super.grabar();
  }

  private obtenerNombresucursal(csucursal: number): string {
    let nombresucursal = "";
    this.lsucursales.forEach(sucursal => {
      if (sucursal.value == csucursal) {
        nombresucursal = sucursal.label;
      }
    });
    return nombresucursal;
  }

  private obtenerTransaccionActual(): void {
    if (this.tran === 905) {
      this.consumirS3 = true;
      this.ocultarfinicio = true;
      this.firmar = true;
    }
  }

  private consultarDocumentosS3(fechaFin: Date): void {
    if (!this.consumirS3) {
      return;
    }
    const fbuscar = this.fechaToInteger(fechaFin);
    this.llenarInformacionComponenteDocs(fbuscar);
    this.componentedocs.cargarTiposDocumetosRegistroParamObservable().subscribe({
      next: (data) => {
        this.verificarExistenciaS3();
      },
      error: (error) => {
      },
      complete: () => {
      }
    });
  }

  private llenarInformacionComponenteDocs(fechaBuscar: number): void {
    this.idRelacion = "";
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = this.tran;
    this.generarIdRelacion(fechaBuscar);
    this.componentedocs.valoridrelacionado = this.idRelacion;
  }

  private verificarExistenciaS3(): void {
    if (!this.estaVacio(this.componentedocs.registro.idrelacionado)) {//subido al S3
      this.esDocumentoS3 = true;
      this.componentedocs.esRequerido = false;
    } else { //no esta subido al S3
      this.esDocumentoS3 = false;
    }
  }

  public moveDate(fechaFin: Date): void {
    this.consultarDocumentosS3(fechaFin);
  }

  public generarIdRelacion(fechaBuscar: number): void {
    let cpersona = "";
    let id = "";
    if (!this.todasLasSucursales) {

      if (!this.permitirTodo || !this.permitirAgencia) {
        if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
          cpersona = this.mfiltros.cpersona;
        } else {
          cpersona = this.appService.dtoServicios.mradicacion['cp'];
        }
      } else {
        cpersona = (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) ? this.mfiltros.cpersona : this.appService.dtoServicios.mradicacion['cp'];
      }
    } else if (this.permitirTodo) {

      if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
        cpersona = this.mfiltros.cpersona;
      } else {
        cpersona = "0";
      }
    } else if (this.permitirAgencia) {
      cpersona = (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) ? this.mfiltros.cpersona : this.appService.dtoServicios.mradicacion['cp'];
    } else {
      cpersona = this.appService.dtoServicios.mradicacion['cp'];
    }
    id = cpersona + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;
    this.idRelacion = id;
  }

  esNumero(value: any): boolean {
    return !isNaN(parseFloat(value)) && isFinite(value);
  }

}
