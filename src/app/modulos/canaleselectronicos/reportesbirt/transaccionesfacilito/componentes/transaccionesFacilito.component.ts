import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-transacciones-facilito',
  templateUrl: 'transaccionesFacilito.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovPersonasComponent]
})
export class TransaccionesFacilitoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public lReferenciasBusqueda: SelectItem[] = [{ label: '...', value: null }];
  public ltipopagos: SelectItem[] = [{ label: '...', value: null }];
  public mostrarSocio = false;
  public mostrarUsuario = false;
  public mostrarReferencia = false;
  public opCriterio: number = 0;
  public opTipoPago: number = 0;
  public maxDateValue: Date = new Date();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'TRANSACCIONESFACILITO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.maxDateValue = this.fechaactual;
    this.cargarTipoPagos();
    this.cargarTipoReferencia();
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

  consultar() {

  }

  criterioBusqueda(idrefenrecia: any) {
    if (!this.estaVacio(idrefenrecia)) {
      switch (idrefenrecia) {
        case 1:
          this.mostrarSocio = true;
          this.mostrarUsuario = false;
          this.mostrarReferencia = false;
          break;
        case 2:
          this.mostrarUsuario = true;
          this.mostrarSocio = false;
          this.mostrarReferencia = false;
          break;
        case 3:
          this.mostrarReferencia = true
          this.mostrarUsuario = false;
          this.mostrarSocio = false;
          break;
        default:
          this.mostrarReferencia = false
          this.mostrarUsuario = false;
          this.mostrarSocio = false;
          break;
      }
    } else {
      this.mostrarReferencia = false
      this.mostrarUsuario = false;
      this.mostrarSocio = false;
    }
  }

  cargarTipoPagos() {
    this.ltipopagos.push({ label: 'NINGUNO', value: 0 });
    this.ltipopagos.push({ label: 'PAGOS PROGRAMADOS', value: 1 });
    this.ltipopagos.push({ label: 'PAGOS PROGRAMADOS EXITOSOS', value: 2 });
    this.ltipopagos.push({ label: 'PAGOS PROGRAMADOS FALLIDOS', value: 3 });
    this.ltipopagos.push({ label: 'PAGOS POR CANALES', value: 4 });
    this.ltipopagos.push({ label: 'PAGOS POR CANALES EXITOSOS', value: 5 });
    this.ltipopagos.push({ label: 'PAGOS POR CANALES FALLIDOS', value: 6 });
  }

  cargarTipoReferencia() {
    this.lReferenciasBusqueda.push({ label: 'NINGUNO', value: 0 });
    this.lReferenciasBusqueda.push({ label: 'IDENTIFICACIÓN DEL SOCIO', value: 1 });
    this.lReferenciasBusqueda.push({ label: 'IDENTIFICACIÓN DEL USUARIO', value: 2 });
    this.lReferenciasBusqueda.push({ label: 'ID. REFERENCIA', value: 3 });
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {

  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }

  consultarCatalogos(): void {
  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.identificacionsoc = reg.registro.identificacion;
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.nombre = reg.registro.nombre;
    }
  }

  actualizarmaxDateValue() {
    const factualint = this.fechaToInteger(this.fechaactual);

    if (this.mcampos.fdesde) {
      const anio = this.mcampos.fdesde.getFullYear();
      const mes = this.mcampos.fdesde.getMonth() + 1;

      if (this.mostrarSocio) {
        this.maxDateValue = new Date(anio, mes + 5, 0);
        if (this.maxDateValue > this.fechaactual) {
          this.mcampos.fhasta = this.fechaactual;
        } else {
          this.mcampos.fhasta = this.maxDateValue;
        }
      } else {
        // Día 0 del siguiente mes = último día del mes actual
        this.maxDateValue = new Date(anio, mes, 0);
        const maxDateValueInt = this.fechaToInteger(this.maxDateValue);
        if (factualint <= maxDateValueInt) {
          this.mcampos.fhasta = this.fechaactual;
        } else {
          this.mcampos.fhasta = this.maxDateValue;
        }
      }
    }
  }

  reporteRegistros(): void {
    this.jasper.parametros.codConexion = 'SQL';
    this.jasper.parametros.codDB = 'TH';

    this.jasper.parametros.identificacionsoc = '0';
    this.jasper.parametros.identificacionuser = '0';
    this.jasper.parametros.tipoparametro = this.opCriterio;
    this.jasper.parametros.idreferencia = '0';

    switch (this.opCriterio) {
      case 1:  //socio
        if (this.mcampos.identificacionsoc != undefined && this.mcampos.identificacionsoc != null) {
          this.jasper.parametros.identificacionsoc = this.mcampos.identificacionsoc;
        } else {
          this.mostrarMensajeError('SE REQUIERE DATOS DEL SOCIO');
          return;
        }
        break;
      case 2:   //usuario
        if (this.mcampos.identificacionuser != undefined && this.mcampos.identificacionuser != null) {
          this.jasper.parametros.identificacionuser = this.mcampos.identificacionuser;
        } else {
          this.mostrarMensajeError('SE REQUIERE DATOS DEL USUARIO');
          return;
        }
        break;
      case 3:   //referencia
        if (this.mcampos.docReferencia != undefined && this.mcampos.docReferencia != null) {
          this.jasper.parametros.idreferencia = this.mcampos.docReferencia;
        } else {
          this.mostrarMensajeError('SE REQUIERE DATOS DE LA REFERENCIA');
          return;
        }
        break;
      default:
        break;
    }

    this.jasper.parametros.tipopago = this.opTipoPago;
    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);

    this.jasper.nombreReporteJasper = '45/sr_logtransaccional.jasper';
    this.jasper.nombreArchivo = 'DETALLE DE TRANSACCIONES';
    this.jasper.generaReporteCore();
  }
}