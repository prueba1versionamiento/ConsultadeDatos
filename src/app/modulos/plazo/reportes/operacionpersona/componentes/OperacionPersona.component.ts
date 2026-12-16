import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-cartera-por-vencer',
  templateUrl: 'opereacionpersona.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule]
})
export class OperacionPersonaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;


  @ViewChild('tblapagos', { static: false })
  public jasper: JasperComponent;

  @ViewChild('certdep', { static: false })
  public jasperpagare: JasperComponent;

  @ViewChild(JasperComponent, { static: false })
  public fiscal: JasperComponent;

  mostrarLicitudFondos = false;
  mostrarOperacionRenovable = false;
  montomaximoPermitidoLavadoActivos = 0;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'CARTERAVENCIDA', false, false);
    this.componentehijo = this;
    this.mostrarLicitudFondos = false;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.mfiltros.ffin = this.fechaactual;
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

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod === 'OK') {

      if (typeof (resp.TGENPARAMETROS) != "undefined") {
        this.montomaximoPermitidoLavadoActivos = resp.TGENPARAMETROS.numero;
      }
    }

  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
    }
  }

  descargarReporteHistorialDPF(): void {
    this.jasper.nombreReporteJasper = '6/historialplazofijo.jasper';
    this.jasper.nombreArchivo = 'TABLA_PAGOS_' + this.mfiltros.cpersona;

    // Agregar parametros
    this.jasper.parametros.cpersona = this.mfiltros.cpersona;
    if (this.mcampos.fdesde == undefined || this.mcampos.fdesde == null) {
      this.jasper.parametros.finicio = 0;
      this.jasper.parametros.ffin = 0;
    } else {
      if (this.mcampos.fhasta == undefined || this.mcampos.fdesde == null) {
        this.mostrarMensajeError("SELECCIONE LA FECHA DE FIN");
        return;
      } else {
        this.jasper.parametros.finicio = this.fechaToInteger(this.mcampos.fdesde);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mcampos.fhasta);
      }
    }
    this.jasper.parametros.fechareporte = this.fechaactualinteger
    this.jasper.generaReporteCore();
  }
}
