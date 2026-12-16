import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SolicitudComponent } from './_solicitud.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-datos-generales',
  templateUrl: '_datosGenerales.html',
  standalone: true,
  imports: [SharedModule, LovOperVistaComponent]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioSolicitud', { static: true }) formularioSolicitud: NgForm;

  @ViewChild(LovOperVistaComponent, { static: false })
  public lovOperacionVista: LovOperVistaComponent;

  @ViewChild(AccionesEditarComponent, { static: true })
  public accionesEditar: AccionesEditarComponent;

  public digitalizarDocumentos: boolean = false;

  @Input()
  solicitud: SolicitudComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFGENERALTESORERIA', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.solicitud.registro.formadepago = null;
  }

  ngAfterViewInit() {
    if (!this.estaVacio(this.lovOperacionVista)) {
      this.lovOperacionVista.buscarporcuenta = false;
      this.lovOperacionVista.mostrardatos = false;
    }
    this.digitalizarDocumentos = environment.TTCR_DIG_DOCUMENTO;
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    // No existe para el padre
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No existe para el padre
  }

  /** Es para buscar directamente la consulta de p-dialog */
  fijarValorBusquedaOperacion(coperacion, value: boolean) {
    this.lovOperacionVista.mfiltros.pk = coperacion;
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.consultarOperacionDirecto() // especial para este caso de consulta
  }

  /**Muestra lov de operaciones a la vista para debito a cuenta. */
  mostrarLovOperacionVista(): void {
    this.lovOperacionVista.lconsulta = [];
    this.lovOperacionVista.mfiltros = {};
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.mfiltros.cpersona = this.mfiltros.cpersona;
    this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionVistaSelec(reg: any): void {
    this.solicitud.registro.coperaciondebito = reg.registro.coperacion; // falta ponere este campo en la solicitud
    this.mcampos.nombre = reg.registro.nombre;
    this.mcampos.cmodena = reg.registro.cmoneda;
  }

  validarCondiciones(solicitud: any): boolean {
    const estadocivil = solicitud.registro.mdatos.estadocivil;
    const sepbienesconyugue = solicitud.registro.mdatos.sepbienesconyugue;
    const sepbienesunionlibre = solicitud.registro.mdatos.sepbienesunionlibre;

    if ((estadocivil == 'C' || estadocivil == 'U')) {
      if (sepbienesconyugue !== null && !sepbienesconyugue) {
        return true;
      } else if (sepbienesunionlibre !== null && !sepbienesunionlibre) {
        return true;
      } else {
        return false;
      }
    }
  }

}
