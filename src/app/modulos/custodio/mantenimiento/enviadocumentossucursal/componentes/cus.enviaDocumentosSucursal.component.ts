import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CusTransferenciaDetalleComponent } from '../submodulos/cus._transferenciaDetalle.component';
import { CusOperacionCustodioComponent } from '../submodulos/cus._operacionCustodio.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-envia-documentos-sucursal',
  templateUrl: 'cus.enviaDocumentosSucursal.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovPersonasComponent, JasperModule, CusOperacionCustodioComponent, CusTransferenciaDetalleComponent]
})
export class CusEnvioDocumentosSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild('fechas', { static: true }) divFechas: ElementRef;

  @ViewChild('pagareDocSucursal', { static: false })
  public jasper: JasperComponent;

  @ViewChild(CusTransferenciaDetalleComponent, { static: true })
  transferenciaDetalleComponent: CusTransferenciaDetalleComponent;

  @ViewChild(CusOperacionCustodioComponent, { static: true })
  operacionesCustodioComponent: CusOperacionCustodioComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  private personaCustodio: any;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lmotivos: SelectItem[] = [{ label: '...', value: null }];
  public linstitucionfinanciera: SelectItem[] = [{ label: '...', value: null }];
  tiposSinFechas = ['PD', 'HT', 'FG'];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'ENVIADOCUMENTOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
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

  // Inicia CONSULTA *********************
  consultar() {
    this.operacionesCustodioComponent.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return this.operacionesCustodioComponent.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.operacionesCustodioComponent.postQuery(resp);
    this.transferenciaDetalleComponent.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.tran === 12) {
      if (this.estaVacio(this.operacionesCustodioComponent.mcampos.obsentregafuncionario)) {
        return this.mostrarMensajeError('INGRESE LA OBSERVACION');
      }

      if (this.operacionesCustodioComponent.mcampos.cmotivo !== 'PGGI' && this.estaVacio(this.operacionesCustodioComponent.mcampos.numeroacta)) {
        return this.mostrarMensajeError('INGRESE EL NUMERO DE ACTA');
      }
    }



    if (this.appService.dtoServicios.mradicacion.cusuario !== this.personaCustodio) {
      this.mostrarMensajeError('SOLO LA PERSONA CUSTODIO DEBE REALIZAR ESTA OPERACIÓN');
      return;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento

    // Los registros de la consulta se filtrar solo aquellos que tienen un valor verdader a enviar a sucursal.
    this.operacionesCustodioComponent.lregistros = this.operacionesCustodioComponent.lregistrosConsulta
      .filter(o => { return o.mdatos.enviasucursal == true || o.mdatos.enviasucursal == 1 })
      .map(o => {
        if (this.tran === 12)
          o.obsentregafuncionario = this.operacionesCustodioComponent.mcampos.obsentregafuncionario;
        o.numeroacta = this.operacionesCustodioComponent.mcampos.numeroacta;
        return o;
      });

    if (this.tran == 12) {
      this.rqMantenimiento.cusuariodestino = this.operacionesCustodioComponent.mcampos.cusuario;
      this.rqMantenimiento.motivo = this.operacionesCustodioComponent.mcampos.cmotivo;
    } else {
      this.rqMantenimiento.cagenciadestino = this.operacionesCustodioComponent.mfiltros.cagencia;
      this.rqMantenimiento.csucursaldestino = this.operacionesCustodioComponent.mfiltros.csucursal;
    }
    this.rqMantenimiento.ctipodocumento = this.operacionesCustodioComponent.mcampos.ctipodocumento;

    super.addMantenimientoPorAlias(this.operacionesCustodioComponent.alias, this.operacionesCustodioComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.transferenciaDetalleComponent.alias, this.transferenciaDetalleComponent.getMantenimiento(2));
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.operacionesCustodioComponent.postCommit(resp, this.getDtoMantenimiento(this.operacionesCustodioComponent.alias));
    this.transferenciaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.transferenciaDetalleComponent.alias));
  }


  crearDetalle(reg: any) {
    this.transferenciaDetalleComponent.crearDetalle(reg);
  }

  limpiarRegistros() {
    this.transferenciaDetalleComponent.lregistros = [];
    this.transferenciaDetalleComponent.totalmonto = 0.00;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 50;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

    const consultaMotivos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 700, activo: true });
    consultaMotivos.cantidad = 20;
    this.addConsultaCatalogos('MOTIVOS', consultaMotivos, null, null, 'pk.cdetalle');

    const consultaTipoDocumento = super.crearConsulta('TcusTipoDocumento', 'Y', 't.nombre', null, null, null);
    consultaTipoDocumento.cantidad = 50;
    this.addConsultaCatalogos('TIPODOCUMENTO', consultaTipoDocumento, this.transferenciaDetalleComponent.ltipodocumentos, super.llenaListaCatalogo, 'pk');

    const consultaEntidadFinanciera = super.crearConsulta('TcusInstitucionFinanciera', 'Y', 't.nombre', null, null);
    consultaEntidadFinanciera.cantidad = 50;
    this.addConsultaCatalogos('INSFINANCIERA', consultaEntidadFinanciera, this.linstitucionfinanciera, super.llenaListaCatalogo, 'pk');
    const consultarPersonaCustodio = super.crearConsulta('TcusCustodio', 'N', 't.pk', null, null);
    this.addConsultaCatalogos('PERSONACUSTODIO', consultarPersonaCustodio, null, super.llenaListaCatalogo);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (resp.MOTIVOS) {
      this.lmotivos = [{ label: '...', value: null }];
      resp.MOTIVOS.forEach(item => {
        if (item.pk.cdetalle != 'PGNE') {
          this.lmotivos.push({ label: item.nombre, value: item.pk.cdetalle });
        }
      });
    }
    if (resp.PERSONACUSTODIO !== undefined && resp.PERSONACUSTODIO !== null) {
      this.personaCustodio = resp.PERSONACUSTODIO.cusuario;
      this.validarPersonaCustodio(this.personaCustodio);
    }
  }
  validarPersonaCustodio(cusuariocustodio: String) {
    if (this.appService.dtoServicios.mradicacion.cusuario !== cusuariocustodio) {
      this.mostrarMensajeError('SOLO LA PERSONA CUSTODIO DEBE REALIZAR ESTA OPERACIÓN');
    }
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
    this.lovUsuarios.showDialog();

  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.operacionesCustodioComponent.mcampos.csucursal = reg.registro.mdatos.csucursal;
      this.operacionesCustodioComponent.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.csucursal = reg.registro.mdatos.csucursal;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
    }
  }

  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersonalov = reg.registro.nombre;
      this.mcampos.cpersonalov = reg.registro.cpersona;
      this.operacionesCustodioComponent.mfiltrosigual.cpersona = reg.registro.cpersona;
      this.transferenciaDetalleComponent.mfiltrosigual.cpersona = reg.registro.cpersona;
    }
  }

  public cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
        }
      }
    }
    if (this.tran == 12) {
      this.operacionesCustodioComponent.mcampos.cagenciaope = this.lagencias[1].value;
    } else {
      this.operacionesCustodioComponent.mfiltros.cagencia = this.lagencias[1].value;
    }
  }

  selectMotivo(event: any) {
    if (event.value != 'PGGI') {
      this.operacionesCustodioComponent.mcampos.cinstfinanciera = null;
    }
  }

  public descargarReporte(): void {
    if (!this.validarFiltrosReporte()) {
      return;
    }

    const { csucursalope, cagenciaope, ctipodocumento, finicio, ffin } = this.operacionesCustodioComponent.mcampos;
    const { csucursal, cagencia } = this.operacionesCustodioComponent.mfiltros;

    if (this.tran === 12) {
      this.jasper.nombreReporteJasper = '43/report_env_doc_usuario_func';
      this.jasper.nombreArchivo = 'REPORTE_ENVIO_DOC_USUARIO_FUNCIONARIO' + this.appService.dtoServicios.mradicacion.fcontable;
      this.jasper.parametros.cpersona = this.estaVacio(this.operacionesCustodioComponent.mfiltrosigual.cpersona)
        ? null
        : this.operacionesCustodioComponent.mfiltrosigual.cpersona;
      this.jasper.parametros.csucursalope = csucursalope;
      this.jasper.parametros.cagenciaope = cagenciaope;
    } else {
      this.jasper.nombreReporteJasper = '43/report_env_doc_sucursal';
      this.jasper.nombreArchivo = 'REPORTE_ENVIO_DOC_SUCURSAL' + this.appService.dtoServicios.mradicacion.fcontable;
      this.jasper.parametros.csucursalope = csucursal;
      this.jasper.parametros.cagenciaope = cagencia;
    }

    // Agregar parametros
    this.jasper.parametros.finicio = this.estaVacio(finicio) ? null : this.fechaToInteger(finicio);
    this.jasper.parametros.ffin = this.estaVacio(ffin) ? null : this.fechaToInteger(ffin);
    this.jasper.parametros.ctipodocumento = ctipodocumento;

    this.jasper.generaReporteCore();
  }

  private validarFiltrosReporte(): boolean {
    const { csucursalope, cagenciaope, ctipodocumento, finicio, ffin } = this.operacionesCustodioComponent.mcampos;
    const { csucursal, cagencia } = this.operacionesCustodioComponent.mfiltros;

    if (this.tran === 12) {
      const camposVacios = this.estaVacio(cagenciaope) || this.estaVacio(csucursalope) || this.estaVacio(ctipodocumento) || this.estaVacio(finicio) || this.estaVacio(ffin);
      if (camposVacios) {
        this.mostrarMensajeInfo("SELECCIONAR VALORES REQUERIDOS PARA LA CONSULTA Y GENERACIÓN DE REPORTES");
        return false;
      }
      return true;
    }

    if (this.tran === 15) {
      const camposHipoteca = this.estaVacio(cagencia) || this.estaVacio(csucursal) || this.estaVacio(ctipodocumento);
      if (camposHipoteca) {
        this.mostrarMensajeInfo("SELECCIONAR VALORES REQUERIDOS PARA LA CONSULTA Y GENERACIÓN DE REPORTES");
        return false;
      }

      const requiereFechas = !this.esTipoDocumentoSinFechas(ctipodocumento);
      if (requiereFechas && (this.estaVacio(finicio) || this.estaVacio(ffin))) {
        this.mostrarMensajeInfo("SELECCIONAR VALORES REQUERIDOS PARA LA CONSULTA Y GENERACIÓN DE REPORTES");
        return false;
      }
    }

    return true;
  }

  private esTipoDocumentoSinFechas(ctipodocumento: string): boolean {
    return ['PD', 'HT'].includes(ctipodocumento);
  }

  accionesTipoDocumento(event: any) {
    this.operacionesCustodioComponent.esPagare = event.value === 'PG';
    this.transferenciaDetalleComponent.esPagare = event.value === 'PG';
    this.operacionesCustodioComponent.esContrato = event.value === 'CN';
    this.transferenciaDetalleComponent.esContrato = event.value === 'CN';

    if (this.mod === 43 && this.tran === 15) {
      if (event.value === 'PD' || event.value === 'HT') {
        this.accionesColumnaCartera(event);
        this.divFechas.nativeElement.style.display = 'none';
      } else {
        this.divFechas.nativeElement.style.display = 'flex';
        this.accionesColumnaCartera(event);
      }
    } else {
      this.accionesColumnaCartera(event);
    }
  }

  accionesColumnaCartera(event: any) {
    if (event.value === 'PD' || event.value === 'HT') {
      this.operacionesCustodioComponent.esPagare = false;
      this.transferenciaDetalleComponent.esPagare = false;
      this.operacionesCustodioComponent.esContrato = false;
      this.transferenciaDetalleComponent.esContrato = false;
    } else if (event.value === 'CN') {
      this.operacionesCustodioComponent.esPagare = false;
      this.transferenciaDetalleComponent.esPagare = false;
      this.operacionesCustodioComponent.esContrato = true;
      this.transferenciaDetalleComponent.esContrato = true;
    } else {
      this.operacionesCustodioComponent.esContrato = false;
      this.transferenciaDetalleComponent.esContrato = false;
      this.operacionesCustodioComponent.esPagare = true;
      this.transferenciaDetalleComponent.esPagare = true;
    }
  }

}
