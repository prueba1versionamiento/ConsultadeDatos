import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-transacciones-masivas-ncm',
  templateUrl: 'transaccionesMasivasNcm.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovOperVistaComponent, LovPersonasComponent]
})
export class TransaccionesMasivasNcmComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovOperVistaComponent, { static: false })
  lovOperacionVista: LovOperVistaComponent;

  public lestados: SelectItem[] = [{ label: '...', value: null }];
  public lReferenciasBusqueda: SelectItem[] = [{ label: '...', value: null }];
  public tipoTransaccion;    // Credito -> 1, Debito -> 2 
  public idEstado: number = -1;
  public maxDateValue: Date = new Date();
  public opCriterio: number;
  public mostrarDivPersona = false;
  public mostrarDivCuenta = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'TRANSACCIONESMASIVAS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.cargarOpcionBusqueda();
    this.cargarOpcionEstados();
    this.maxDateValue = this.fechaactual;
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

  /**Muestra lov de operaciones */
  mostrarLovOperacionVista(): void {
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.showDialogPersona();
  }

  /**Retorno de lov de operaciones. */
  fijarLovOperacionVistaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cmoneda = reg.registro.cmoneda;
      this.mcampos.coperacionvista = reg.registro.coperacion;
      this.mcampos.identificacion = reg.registro.mcampos.identificacion;
      this.mcampos.nmoneda = reg.registro.moneda;
      this.mcampos.ntipoprod = reg.registro.producto + ' - ' + reg.registro.tipoproducto;
      this.consultar();
    }
  }

  actualizarmaxDateValue() {
    const factualint = this.fechaToInteger(this.fechaactual);

    if (this.mcampos.fdesde) {
      const anio = this.mcampos.fdesde.getFullYear();
      const mes = this.mcampos.fdesde.getMonth() + 1;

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

  cargarOpcionBusqueda() {
    this.lReferenciasBusqueda.push({ label: 'N° CUENTA', value: 1 });
    this.lReferenciasBusqueda.push({ label: 'DATOS DEL SOCIO', value: 2 });
  }

  cargarOpcionEstados() {
    // (3,5) -> "Exitoso" 1
    // (4,6) -> "Fallido" 0
    // (-1)  -> "Todos"
    this.lestados.push({ label: 'EXITOSO', value: 1 });
    this.lestados.push({ label: 'FALLIDO', value: 0 });
    this.lestados.push({ label: 'TODOS', value: -1 });
  }

  criterioBusqueda(idrefenrecia: any) {
    if (!this.estaVacio(idrefenrecia)) {
      switch (idrefenrecia) {
        case 1:
          this.mostrarDivCuenta = true;
          this.mostrarDivPersona = false;
          break;
        case 2:
          this.mostrarDivCuenta = false;
          this.mostrarDivPersona = true;
          break;
        default:
          this.mostrarDivCuenta = false;
          this.mostrarDivPersona = false;
          break;
      }
    } else {
      this.mostrarDivCuenta = true;
      this.mostrarDivPersona = false;
    }
  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.nombre = reg.registro.nombre;
      this.actualizarmaxDateValue();
    }
  }

  public manejarDatosLovOperacionVista(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
    this.mcampos.identificacion = resp.OPERACION.identificacion;
  }

  reporteRegistros(): void {
    this.jasper.parametros.identificacion = '0';
    this.jasper.parametros.coperacion = '0';

    switch (this.opCriterio) {
      case 1:  //nro cuenta
        if (this.mcampos.coperacionvista != undefined && this.mcampos.coperacionvista != null) {
          this.jasper.parametros.coperacion = this.mcampos.coperacionvista;
        } else {
          this.mostrarMensajeError('SE REQUIERE DATOS DE LA CUENTA');
          return;
        }
        break;
      case 2:   //persona
        if (this.mcampos.identificacion != undefined && this.mcampos.identificacion != null) {
          this.jasper.parametros.identificacion = this.mcampos.identificacion;
        } else {
          this.mostrarMensajeError('SE REQUIERE DATOS DEL SOCIO');
          return;
        }
        break;
      default:
        break;
    }

    if (this.tipoTransaccion == undefined) {
      this.mostrarMensajeError('SELECCIONE TIPO DE TRANSACCIÓN');
      return;
    }

    this.jasper.parametros.codConexion = 'SQL';
    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
    this.jasper.parametros.TipoTransaccion = Number(this.tipoTransaccion);
    this.jasper.parametros.Estado = Number(this.idEstado);

    this.jasper.nombreReporteJasper = '45/ntm_notasdetransaccionesmasivas.jasper';
    this.jasper.nombreArchivo = 'TRANSACCIONES MASIVAS NCM';
    this.jasper.generaReporteCore();
  }
}
